"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { compare, type Comparison } from "./compare";
import { stopSpeaking } from "./speech";
import { logStudy } from "./store";

const MAX_SECONDS = 30;

// TypeScript chưa có kiểu cho API nhận dạng giọng nói (Chrome, Edge, Safari).
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(track?: MediaStreamTrack): void;
  stop(): void;
  abort(): void;
};

function recognitionClass() {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const canTranscribe = () => typeof window !== "undefined" && !!recognitionClass();

/** Lỗi làm việc nhận dạng không thể tiếp tục. Lỗi khác (như im lặng quá lâu) thì nghe tiếp. */
const FATAL: Record<string, string> = {
  network: "Không kết nối được dịch vụ nhận dạng giọng nói. Hãy kiểm tra mạng, hoặc mở bằng Chrome (Brave chặn dịch vụ này).",
  "service-not-allowed": "Trình duyệt không cho dùng dịch vụ nhận dạng giọng nói. Hãy thử mở bằng Chrome.",
  "not-allowed": "Trình duyệt không cho dùng dịch vụ nhận dạng giọng nói. Hãy kiểm tra quyền micro.",
  "language-not-supported": "Trình duyệt này không nhận dạng được tiếng Nhật. Hãy thử mở bằng Chrome.",
  "audio-capture": "Máy không cho vừa ghi âm vừa chuyển thành chữ.",
  aborted: "Máy không cho vừa ghi âm vừa chuyển thành chữ.",
};

export type Transcript = {
  state: "off" | "listening" | "finishing" | "done";
  result: Comparison | null;
  problem: string | null;
};

const OFF: Transcript = { state: "off", result: null, problem: null };

type Session = { cancelled: boolean; stream?: MediaStream; media?: MediaRecorder; recognition?: Recognition; timer?: ReturnType<typeof setTimeout> };

/** Ghi âm giọng người học; bản ghi chỉ nằm trong bộ nhớ của trang, mất khi rời đi. */
export function useRecorder(furigana: string, liveText: boolean, onDone?: () => void) {
  const [status, setStatus] = useState<"idle" | "starting" | "recording">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<Transcript>(OFF);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<Session | null>(null);

  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const release = (s: Session) => {
    clearTimeout(s.timer);
    s.stream?.getTracks().forEach((t) => t.stop());
  };

  useEffect(
    () => () => {
      const s = session.current;
      if (!s) return;
      s.cancelled = true;
      s.recognition?.abort();
      if (s.media?.state === "recording") s.media.stop();
      release(s);
    },
    [],
  );

  const stop = useCallback(() => {
    const s = session.current;
    if (s?.media?.state === "recording") s.media.stop();
  }, []);

  const start = async () => {
    if (status !== "idle") return;
    stopSpeaking();
    setError(null);
    setTranscript(OFF);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(
        window.isSecureContext
          ? "Trình duyệt này không hỗ trợ ghi âm."
          : "Trình duyệt chỉ cho ghi âm khi mở bằng https hoặc localhost.",
      );
      return;
    }
    if (session.current) {
      session.current.recognition?.abort();
      release(session.current);
    }
    const s: Session = { cancelled: false };
    session.current = s;
    setStatus("starting");
    try {
      s.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (s.cancelled) return release(s);
      const media = new MediaRecorder(s.stream);
      s.media = media;
      const chunks: Blob[] = [];
      let finish = () => release(s);
      media.ondataavailable = (e) => chunks.push(e.data);
      media.onstop = () => {
        clearTimeout(s.timer);
        if (s.cancelled) return;
        // Đang nhận dạng thì để nó chốt câu cuối rồi mới tắt micro.
        if (s.recognition) finish();
        else release(s);
        setUrl(URL.createObjectURL(new Blob(chunks, { type: media.mimeType })));
        setStatus("idle");
        logStudy();
        onDone?.();
      };
      media.start();
      setUrl(null);
      setStatus("recording");
      s.timer = setTimeout(stop, MAX_SECONDS * 1000);
      if (liveText) finish = transcribe(s);
    } catch (e) {
      release(s);
      if (s.cancelled) return;
      setStatus("idle");
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "Bạn chưa cho phép dùng micro. Hãy bật quyền micro cho trang này trong trình duyệt."
          : name === "NotFoundError"
            ? "Không tìm thấy micro trên máy."
            : "Không ghi âm được. Hãy thử lại.",
      );
    }
  };

  /** Chuyển giọng nói thành chữ ngay trong lúc ghi. Hỏng thì vẫn giữ được bản ghi. Trả về hàm kết thúc. */
  const transcribe = (s: Session) => {
    const Recognition = recognitionClass();
    if (!Recognition) {
      const problem = "Trình duyệt này không chuyển được giọng nói thành chữ. Hãy mở bằng Chrome, Edge hoặc Safari.";
      setTranscript({ state: "done", result: null, problem });
      return () => release(s);
    }
    const recognition = new Recognition();
    s.recognition = recognition;
    let before: string[] = []; // phần đã nghe ở các lượt trước, khi dịch vụ tự ngắt giữa chừng
    let heard: string[] = [];
    let problem: string | null = null;
    let running = false;
    let finishing = false;
    let settled = false;
    const active = () => !s.cancelled && session.current === s;

    const settle = () => {
      if (settled) return;
      settled = true;
      release(s);
      if (active()) setTranscript({ state: "done", result: compare(furigana, heard), problem });
    };
    const listen = () => {
      const track = s.stream?.getAudioTracks()[0];
      try {
        recognition.start(track);
        running = true;
      } catch {
        problem = FATAL.aborted;
        if (active()) setTranscript({ state: "listening", result: compare(furigana, heard), problem });
      }
    };

    recognition.lang = "ja-JP";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;
    recognition.onresult = (e) => {
      if (settled || !active()) return;
      const segments = Array.from(e.results, (alts) => Array.from(alts, (a) => a.transcript)).filter((a) => a.length > 0);
      const most = Math.max(1, ...segments.map((a) => a.length));
      heard = Array.from({ length: most }, (_, k) => (before[0] ?? "") + segments.map((a) => a[k] ?? a[0]).join(""));
      setTranscript({ state: finishing ? "finishing" : "listening", result: compare(furigana, heard), problem });
    };
    recognition.onerror = (e) => {
      if (!finishing) problem = FATAL[e.error] ?? problem;
    };
    recognition.onend = () => {
      running = false;
      if (settled || !active()) return;
      if (finishing) return settle();
      if (problem) {
        setTranscript({ state: "listening", result: compare(furigana, heard), problem });
        return;
      }
      before = [compare(furigana, heard)?.heard ?? ""];
      setTimeout(() => active() && !finishing && listen(), 200);
    };
    setTranscript({ state: "listening", result: null, problem: null });
    listen();

    return () => {
      finishing = true;
      if (problem || !running) return settle();
      setTranscript((t) => ({ ...t, state: "finishing" }));
      try {
        recognition.stop();
      } catch {
        settle();
      }
      setTimeout(settle, 4000); // phòng khi dịch vụ không trả lời
    };
  };

  return { status, url, transcript, error, start, stop };
}
