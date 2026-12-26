"use client";

import Link from "next/link";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Icon } from "./Icon";
import { RecordButton } from "./RecordButton";
import { Ruby } from "./Ruby";
import { SpeakButton } from "./SpeakButton";

// `turn` tăng mỗi lần bấm nút, nhờ vậy các câu đã mở xem được giấu lại.
const HideContext = createContext({ hidden: false, turn: 0 });

/** Bọc bước REPEAT, giữ trạng thái ẩn tiếng Nhật cho mọi câu bên trong. */
export function RepeatArea({ practiceHref, children }: { practiceHref: string; children: ReactNode }) {
  const [state, setState] = useState({ hidden: false, turn: 0 });
  const { hidden } = state;
  return (
    <HideContext value={state}>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <Link href={practiceHref} className="btn bg-repeat gap-1.5! px-1 text-[0.95rem] whitespace-nowrap text-card">
          <Icon name="mic" className="size-4.5" />
          Luyện phản xạ
        </Link>
        <button
          type="button"
          aria-pressed={hidden}
          onClick={() => setState((s) => ({ hidden: !s.hidden, turn: s.turn + 1 }))}
          className={`btn border-2 border-repeat gap-1.5! px-1 text-[0.95rem] whitespace-nowrap ${hidden ? "bg-repeat-bg text-repeat" : "text-repeat"}`}
        >
          <Icon name={hidden ? "eye" : "eyeOff"} className="size-4.5" />
          {hidden ? "Hiện tiếng Nhật" : "Ẩn tiếng Nhật"}
        </button>
      </div>
      {children}
    </HideContext>
  );
}

/** Câu trong bước REPEAT: khi ẩn chỉ còn tiếng Việt, chạm để xem riêng từng câu. */
export function RepeatLine({ text, furigana, vi, label }: { text: string; furigana: string; vi: string; label?: string }) {
  const { hidden, turn } = useContext(HideContext);
  const [peekTurn, setPeekTurn] = useState(-1);
  const peeking = peekTurn === turn;

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        {label && <p className="tag mb-1">{label}</p>}
        {!hidden && (
          <p lang="ja" className="ja">
            <Ruby s={furigana} />
          </p>
        )}
        {/* Đang ẩn tiếng Nhật thì luôn hiện nghĩa, kể cả khi đã tắt nghĩa trong Cài đặt */}
        <p className={hidden ? "text-lg leading-snug font-semibold" : "meaning mt-0.5 text-[0.95rem] text-muted"}>
          <Ruby s={vi} />
        </p>
        {hidden && (
          <button
            type="button"
            aria-expanded={peeking}
            onClick={() => setPeekTurn(peeking ? -1 : turn)}
            className="min-h-11 w-full text-left"
          >
            {peeking ? (
              <span lang="ja" className="ja reveal block">
                <Ruby s={furigana} />
              </span>
            ) : (
              <span className="text-[0.95rem] text-(--tone) underline underline-offset-4">Xem câu tiếng Nhật</span>
            )}
          </button>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-1">
        <SpeakButton text={text} />
        <RecordButton text={text} furigana={furigana} vi={vi} concealed={hidden} onOpen={() => setPeekTurn(-1)} />
      </div>
    </div>
  );
}
