"use client";

import type { ReactNode } from "react";
import { speak } from "@/lib/speech";
import { Icon } from "./Icon";

/** Nút loa tròn, lấy màu theo khối chứa nó. */
export function SpeakButton({ text }: { text: string }) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      aria-label={`Nghe: ${text}`}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-(--tone-bg) text-(--tone) transition active:scale-90"
    >
      <Icon name="sound" />
    </button>
  );
}

/** Cả ô bấm được để nghe, dùng cho từ thay thế. */
export function SpeakTile({ text, children }: { text: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      className="flex h-full w-full flex-col justify-end rounded-xl bg-(--tone-bg) px-3 pt-1 pb-2.5 text-left transition active:scale-95"
    >
      {children}
    </button>
  );
}
