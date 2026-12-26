"use client";

import Link from "next/link";
import { useState } from "react";
import { PHASES, phaseOf } from "@/lib/phases";
import { dueDays, markReviewed, useStore } from "@/lib/store";
import { DoneSeal, FujiScene } from "./Decor";
import { Icon } from "./Icon";
import { Ruby } from "./Ruby";
import { StudyCalendar } from "./StudyCalendar";

export function DayList({ days }: { days: { day: number; title: string }[] }) {
  const s = useStore();
  const title = (n: number) => days.find((d) => d.day === n)?.title ?? "";
  const learnedCount = Object.keys(s.learned).length;
  const due = dueDays(s);
  const currentPhase = phaseOf(s.currentDay);
  // Chưa chọn gì thì mở đúng khoảng 10 ngày đang học.
  const [pick, setPick] = useState<{ phase: (typeof PHASES)[number]; from: number } | null>(null);
  const phase = pick?.phase ?? currentPhase;
  const from = pick?.from ?? s.currentDay - ((s.currentDay - 1) % 10);

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-ai text-white shadow-lg shadow-ai/25">
        <FujiScene />
        <div className="seigaiha px-5 pt-4 pb-5 sm:px-8">
          <h1 className="font-semibold text-white/90">Học tiếp ngày {s.currentDay}</h1>
          <p className="mt-0.5 text-3xl leading-tight font-bold text-balance">
            <Ruby s={title(s.currentDay)} />
          </p>
          <p className="mt-1 text-white/90">{currentPhase.name}</p>
          <div className="mt-4 grid grid-cols-[2fr_3fr] gap-3">
            <Link href={`/day/${s.currentDay}`} className="btn bg-[#cf3f29] text-white">
              Vào học
            </Link>
            <Link href={`/day/${s.currentDay}/practice`} className="btn bg-white text-[#223d84]">
              <Icon name="mic" />
              Luyện nói
            </Link>
          </div>
          <progress className="bar bar-hero mt-4" max={days.length} value={learnedCount} aria-label="Số ngày đã thuộc" />
          <p className="mt-2 text-sm">
            Đã thuộc {learnedCount}/{days.length} ngày
          </p>
        </div>
      </section>

      <StudyCalendar />

      {due.length > 0 && (
        <section>
          <h2 className="heading mb-2">Cần ôn lại hôm nay ({due.length})</h2>
          <ul className="no-bar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
            {due.map((n) => (
              <li key={n} className={`card flex shrink-0 snap-start items-center gap-2 p-2 pl-4 ${due.length > 1 ? "w-[17rem]" : "w-full"}`}>
                <Link href={`/day/${n}/practice`} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center">
                  <span className="text-sm text-muted">Ngày {n}</span>
                  <span className="truncate font-semibold">
                    <Ruby s={title(n)} />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => markReviewed(n)}
                  aria-label={`Đánh dấu đã ôn ngày ${n}`}
                  className="min-h-11 shrink-0 rounded-xl bg-repeat px-4 font-semibold text-card"
                >
                  Đã ôn
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="heading mb-3">Lộ trình 140 ngày</h2>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Chọn giai đoạn">
          {PHASES.map((p) => {
            const on = p === phase;
            const total = p.to - p.from + 1;
            const done = days.filter((d) => d.day >= p.from && d.day <= p.to && s.learned[d.day]).length;
            return (
              <button
                key={p.from}
                type="button"
                aria-pressed={on}
                aria-label={`${p.name}, ngày ${p.from} đến ${p.to}, đã thuộc ${done} trên ${total}`}
                onClick={() => setPick({ phase: p, from: p.from })}
                className={`shippo flex flex-col items-center rounded-2xl px-2 pt-2 pb-2.5 text-white transition ${on ? "ring-3 ring-ink ring-offset-2 ring-offset-page" : "active:scale-95"}`}
                style={{ backgroundColor: p.color }}
              >
                <span lang="ja" className="mincho text-3xl leading-tight font-bold">
                  {p.kanji}
                </span>
                <span className="text-xs font-semibold">
                  {p.from}–{p.to}
                </span>
                <progress className="bar bar-hero mt-1.5 h-1.5!" max={total} value={done} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div key={from} className="card reveal mt-4 p-3">
          <h3 className="px-1 text-lg font-bold">{phase.name}</h3>
          {phase.to - phase.from >= 10 && (
            <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Chọn khoảng ngày">
              {[0, 10, 20, 30].map((n) => {
                const f = phase.from + n;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={f === from}
                    onClick={() => setPick({ phase, from: f })}
                    className={`min-h-11 rounded-xl text-sm font-semibold ${f === from ? "text-white" : "bg-page text-muted"}`}
                    style={f === from ? { backgroundColor: phase.color } : undefined}
                  >
                    {f}–{f + 9}
                  </button>
                );
              })}
            </div>
          )}
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {days
              .filter((d) => d.day >= from && d.day < from + 10)
              .map((d) => {
                const learned = !!s.learned[d.day];
                const current = d.day === s.currentDay;
                return (
                  <li key={d.day}>
                    <Link
                      href={`/day/${d.day}`}
                      prefetch={false}
                      className={`flex h-full min-h-15 items-center gap-2 rounded-2xl px-2 py-2 ${current ? "text-white" : "bg-page"}`}
                      style={current ? { backgroundColor: phase.color } : undefined}
                    >
                      {learned ? (
                        <DoneSeal />
                      ) : (
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-full bg-card text-sm font-bold tabular-nums ${current ? "text-ink" : "text-muted"}`}
                        >
                          {d.day}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 text-sm leading-snug font-semibold">
                        <Ruby s={d.title} />
                        {learned && <span className="sr-only"> (ngày {d.day}, đã thuộc)</span>}
                        {current && <span className="block text-xs font-normal">Đang học</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      </section>
    </div>
  );
}
