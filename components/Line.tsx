import type { ReactNode } from "react";
import type { Jp } from "@/lib/types";
import { Ruby } from "./Ruby";
import { SpeakButton } from "./SpeakButton";

/** Một câu tiếng Nhật kèm nghĩa và nút nghe. */
export function Line({ s, vi, label }: { s: Jp; vi?: string; label?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        {label && <p className="tag mb-1">{label}</p>}
        <p lang="ja" className="ja">
          <Ruby s={s.furigana} />
        </p>
        {vi && (
          <p className="meaning mt-0.5 text-[0.95rem] text-muted">
            <Ruby s={vi} />
          </p>
        )}
      </div>
      <SpeakButton text={s.text} />
    </div>
  );
}
