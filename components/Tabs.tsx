"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "./Icon";

export type Tab = {
  label: string;
  tone: "copy" | "paste" | "edit" | "repeat" | "sakura" | "teal";
  panel: ReactNode;
};

/**
 * Nội dung các thẻ do Server Component dựng sẵn, ở đây chỉ ẩn/hiện.
 * `steps`: các bước chính, vẽ như những ga nối nhau, dính trên đầu và có nút sang bước kế tiếp.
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
            ? "card sticky top-17 z-5 mt-3 flex px-1 pt-3 pb-2"
            : "flex gap-1 rounded-full bg-page p-1"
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
              className={`tone-${t.tone} relative flex flex-1 items-center justify-center transition-colors ${
                steps
                  ? `min-h-14 flex-col gap-1 text-xs font-bold ${on ? "text-(--tone)" : "text-muted"}`
                  : `min-h-11 rounded-full px-1 text-[0.95rem] font-bold ${on ? "bg-(--tone) text-card" : "text-muted"}`
              }`}
            >
              {steps && (
                <>
                  {i > 0 && <span aria-hidden="true" className={`absolute top-3.5 right-1/2 h-1.5 w-full ${i <= active ? "bg-(--tone)" : "bg-line"}`} />}
                  <span
                    aria-hidden="true"
                    className={`display relative z-1 grid size-9 place-items-center rounded-full border-4 border-(--tone) text-base leading-none ${on ? "bg-(--tone) text-card" : "bg-card text-(--tone)"}`}
                  >
                    {i + 1}
                  </span>
                </>
              )}
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== active} className="reveal pt-3">
          {t.panel}
          {steps && i < tabs.length - 1 && (
            <button type="button" onClick={() => select(i + 1)} className={`btn btn-lg mt-3 w-full tone-${tabs[i + 1].tone} bg-(--tone) text-card`}>
              Tiếp: {tabs[i + 1].label}
              <Icon name="chevron" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
