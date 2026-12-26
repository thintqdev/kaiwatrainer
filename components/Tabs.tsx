"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "./Icon";

export type Tab = {
  label: string;
  /** Chữ Hán trang trí, chỉ dùng cho thẻ bước chính. */
  kanji?: string;
  tone: "copy" | "paste" | "edit" | "repeat" | "sakura" | "teal";
  panel: ReactNode;
};

/**
 * Nội dung các thẻ do Server Component dựng sẵn, ở đây chỉ ẩn/hiện.
 * `steps`: thẻ bước chính, dính trên đầu và có nút sang bước kế tiếp.
 */
export function Tabs({ tabs, label, steps = false }: { tabs: Tab[]; label: string; steps?: boolean }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const top = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const select = (i: number) => {
    setActive(i);
    // Đang cuộn dở thì đưa về đầu bước mới.
    if (steps && top.current && top.current.getBoundingClientRect().top < 64) top.current.scrollIntoView();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const i = (active + move + tabs.length) % tabs.length;
    select(i);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[i].focus();
  };

  return (
    <div ref={top} className={steps ? "scroll-mt-18" : ""}>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={
          steps
            ? "sticky top-17 z-5 -mx-4 flex gap-2 bg-page/95 px-4 pt-3.5 pb-2.5 sm:mx-0 sm:rounded-b-2xl sm:px-2"
            : "flex gap-1 rounded-2xl bg-page p-1"
        }
      >
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`${id}-t${i}`}
              aria-controls={`${id}-p${i}`}
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => select(i)}
              className={`tone-${t.tone} flex flex-1 items-center justify-center transition-colors ${
                steps
                  ? `min-h-15 flex-col rounded-2xl text-xs font-bold ${on ? "shippo bg-(--tone) text-card shadow-md" : "bg-card text-muted"}`
                  : `min-h-11 rounded-xl px-1 text-[0.95rem] font-bold ${on ? "bg-(--tone) text-card" : "text-muted"}`
              }`}
            >
              {t.kanji && (
                <span lang="ja" aria-hidden="true" className="mincho text-2xl leading-tight">
                  {t.kanji}
                </span>
              )}
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== active} className={`reveal ${steps ? "pt-1" : "pt-3"}`}>
          {t.panel}
          {steps && i < tabs.length - 1 && (
            <button type="button" onClick={() => select(i + 1)} className={`btn mt-3 w-full tone-${tabs[i + 1].tone} bg-(--tone) text-card`}>
              Tiếp: {tabs[i + 1].label}
              <Icon name="chevron" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
