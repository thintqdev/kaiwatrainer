"use client";

import { useEffect, useRef, useState } from "react";

/** Quét QR bằng camera ngay trong app. iOS chưa có BarcodeDetector nên giải mã bằng jsQR. */
export function QrScanner({ onScan, onClose }: { onScan: (text: string) => boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const scan = useRef(onScan);
  const [message, setMessage] = useState("Đưa mã QR trên thiết bị kia vào khung hình.");

  useEffect(() => {
    scan.current = onScan;
  });

  useEffect(() => {
    const box = dialog.current!;
    box.showModal();
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;

    (async () => {
      try {
        const [{ default: jsQR }, media] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }),
        ]);
        stream = media;
        if (stopped) return media.getTracks().forEach((t) => t.stop());
        const v = video.current!;
        v.srcObject = media;
        await v.play();
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        const tick = () => {
          if (stopped) return;
          if (v.videoWidth) {
            const scale = Math.min(1, 640 / v.videoWidth);
            canvas.width = v.videoWidth * scale;
            canvas.height = v.videoHeight * scale;
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(data, width, height, { inversionAttempts: "dontInvert" });
            if (found?.data) {
              if (scan.current(found.data)) return box.close();
              setMessage("Đây không phải mã đồng bộ của Mochi Kaiwa.");
            }
          }
          timer = setTimeout(tick, 150);
        };
        tick();
      } catch (e) {
        if (stopped) return;
        const denied = e instanceof DOMException && e.name === "NotAllowedError";
        setMessage(
          denied
            ? "Chưa được phép dùng camera. Hãy cho phép trong cài đặt trình duyệt, hoặc nhập mã bằng tay."
            : "Không mở được camera. Bạn có thể nhập mã bằng tay.",
        );
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Quét mã QR" className="sheet">
      <div className="space-y-4 p-5 pb-8">
        <video ref={video} playsInline muted className="aspect-square w-full rounded-2xl bg-black object-cover" />
        <p role="status" className="text-center">{message}</p>
        <button type="button" onClick={() => dialog.current?.close()} className="btn w-full bg-page">
          Đóng
        </button>
      </div>
    </dialog>
  );
}
