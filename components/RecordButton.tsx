"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Recorder } from "./Recorder";
import { Ruby } from "./Ruby";

type Props = { text: string; furigana: string; vi: string; concealed: boolean; onOpen?: () => void };

/** Nút micro, mở bảng ghi âm từ đáy màn hình. `concealed`: giấu câu mẫu tới khi ghi xong. */
export function RecordButton(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          props.onOpen?.();
          setOpen(true);
        }}
        aria-label={`Ghi âm: ${props.vi}`}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-shu text-card transition active:scale-90"
      >
        <Icon name="mic" />
      </button>
      {open && <Sheet {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function Sheet({ text, furigana, vi, concealed, onClose }: Props & { onClose: () => void }) {
  const [revealed, setRevealed] = useState(!concealed);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label="Ghi âm và so sánh"
      className="sheet"
    >
      <div className="space-y-4 p-5 pb-8">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            {concealed ? (
              <p className="text-xl leading-snug font-bold">
                <Ruby s={vi} />
              </p>
            ) : (
              <>
                <p lang="ja" className="ja">
                  <Ruby s={furigana} />
                </p>
                <p className="meaning text-muted">
                  <Ruby s={vi} />
                </p>
              </>
            )}
            {concealed && revealed && (
              <p lang="ja" className="ja reveal mt-1">
                <Ruby s={furigana} />
              </p>
            )}
          </div>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 px-2 font-semibold text-muted">
            Đóng
          </button>
        </div>
        <Recorder text={text} furigana={furigana} revealed={revealed} onStart={() => setRevealed(!concealed)} onDone={() => setRevealed(true)} />
        {!revealed && (
          <button type="button" onClick={() => setRevealed(true)} className="btn w-full text-muted">
            Xem câu tiếng Nhật
          </button>
        )}
      </div>
    </dialog>
  );
}
