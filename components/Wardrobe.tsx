"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { PHASES } from "@/lib/phases";
import { isUnlocked, SKINS, type Skin, wornSkin } from "@/lib/skins";
import { update, useStore } from "@/lib/store";
import { Mascot } from "./Mascot";

function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={label}
      className="sheet"
    >
      {/* Nút trong form này tự đóng hộp thoại */}
      <form method="dialog" className="p-5 pb-8">
        {children}
      </form>
    </dialog>
  );
}

/** Tủ đồ: bấm vào bộ đã mở để mặc. */
export function Wardrobe({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const worn = wornSkin(s);
  const count = SKINS.filter((k) => isUnlocked(k, s.learned)).length;
  return (
    <Sheet label="Tủ đồ của Mochi" onClose={onClose}>
      <h2 className="text-center text-lg font-bold">Tủ đồ của Mochi</h2>
      <p className="text-center text-sm text-muted">
        Đã mở {count}/{SKINS.length} bộ. Thuộc hết một giai đoạn để mở bộ mới.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {SKINS.map((k) => {
          const open = isUnlocked(k, s.learned);
          const p = PHASES.find((x) => x.from === k.phase);
          return (
            <button
              key={k.id}
              type="button"
              disabled={!open}
              aria-pressed={k.id === worn}
              onClick={() => update({ skin: k.id })}
              className={`flex flex-col items-center rounded-2xl border-3 bg-page px-1 pt-4 pb-2 ${k.id === worn ? "border-shu" : "border-transparent"}`}
            >
              <span className={open ? "" : "opacity-45 grayscale"}>
                <Mascot skin={k.id} className="w-18" />
              </span>
              <span className="mt-1.5 text-sm leading-tight font-semibold">{k.name}</span>
              <span className="mt-0.5 text-xs text-muted">
                {k.id === worn ? "Đang mặc" : open ? "Bấm để mặc" : `Thuộc ngày ${p!.from}–${p!.to}`}
              </span>
            </button>
          );
        })}
      </div>
      <button type="submit" className="btn mt-4 w-full bg-page">
        Đóng
      </button>
    </Sheet>
  );
}

/** Hiện ngay khi vừa thuộc hết một giai đoạn. */
export function UnlockSheet({ skin, onClose }: { skin: Skin; onClose: () => void }) {
  return (
    <Sheet label="Mochi có đồ mới" onClose={onClose}>
      <div className="text-center">
        <Mascot mood="cheer" skin={skin.id} className="mx-auto mt-6 w-44" />
        <h2 className="mt-4 text-2xl font-bold">Qua cổng rồi!</h2>
        <p className="mt-1">
          Bạn đã thuộc hết một giai đoạn. Mochi được tặng bộ <b>{skin.name}</b>.
        </p>
      </div>
      <button type="submit" onClick={() => update({ skin: skin.id })} className="btn mt-5 w-full bg-shu text-card">
        Mặc luôn
      </button>
      <button type="submit" className="btn mt-2 w-full bg-page">
        Để sau
      </button>
    </Sheet>
  );
}
