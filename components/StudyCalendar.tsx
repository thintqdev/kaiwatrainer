"use client";

import { useEffect, useRef, useState } from "react";
import { PHASES } from "@/lib/phases";
import { useMounted } from "@/lib/season";
import { dateKey, useStore } from "@/lib/store";
import { PawSeal } from "./Decor";
import { Icon } from "./Icon";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mondayIndex = (d: Date) => (d.getDay() + 6) % 7;

function streakOf(studied: Set<string>, today: Date) {
  // Hôm nay chưa học thì chuỗi vẫn còn, tính từ hôm qua.
  let d = studied.has(dateKey(today)) ? today : addDays(today, -1);
  let n = 0;
  for (; studied.has(dateKey(d)); d = addDays(d, -1)) n++;
  return n;
}

function Cell({ date, today, done }: { date: Date; today: Date; done: boolean }) {
  const isToday = dateKey(date) === dateKey(today);
  return (
    <span className="grid h-10 place-items-center">
      {done ? (
        <PawSeal color={PHASES[date.getDate() % PHASES.length].color} />
      ) : (
        <span className={`grid size-9 place-items-center rounded-full text-sm tabular-nums ${isToday ? "border-2 border-dashed border-shu font-bold text-shu" : "text-muted"}`}>
          {date.getDate()}
        </span>
      )}
      <span className="sr-only">
        {date.getDate()}/{date.getMonth() + 1}
        {done ? ", đã học" : ""}
      </span>
    </span>
  );
}

function Weekdays() {
  return WEEKDAYS.map((w) => (
    <span key={w} className="text-center text-xs font-semibold text-muted">
      {w}
    </span>
  ));
}

/** Thẻ điểm danh: mỗi ngày có luyện được Mochi đóng một dấu chân. */
export function StudyCalendar() {
  const mounted = useMounted();
  const { studied: list } = useStore();
  const [open, setOpen] = useState(false);
  if (!mounted) return <section className="card h-36" aria-hidden="true" />;

  const studied = new Set(list);
  const today = new Date();
  const monday = addDays(today, -mondayIndex(today));
  const streak = streakOf(studied, today);
  return (
    <section className="card p-3">
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-11 w-full items-center justify-between gap-2 px-1 text-left">
        <span className="heading text-lg!">{streak > 0 ? `Học liền ${streak} ngày` : "Điểm danh nào"}</span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-shu">
          Cả tháng
          <Icon name="chevron" className="size-4" />
        </span>
      </button>
      <div className="grid grid-cols-7 gap-y-1">
        <Weekdays />
        {WEEKDAYS.map((w, i) => {
          const d = addDays(monday, i);
          return <Cell key={w} date={d} today={today} done={studied.has(dateKey(d))} />;
        })}
      </div>
      {open && <Month studied={studied} today={today} onClose={() => setOpen(false)} />}
    </section>
  );
}

function Month({ studied, today, onClose }: { studied: Set<string>; today: Date; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [back, setBack] = useState(0);
  useEffect(() => dialog.current?.showModal(), []);
  const first = new Date(today.getFullYear(), today.getMonth() - back, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const dates = Array.from({ length }, (_, i) => addDays(first, i));
  const arrow = "grid size-11 place-items-center rounded-full bg-page disabled:opacity-30";
  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label="Lịch học trong tháng"
      className="sheet"
    >
      <div className="p-5 pb-8">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Tháng trước" onClick={() => setBack(back + 1)} className={arrow}>
            <Icon name="back" />
          </button>
          <div className="text-center">
            <h2 className="heading">
              Tháng {first.getMonth() + 1}/{first.getFullYear()}
            </h2>
            <p className="text-sm text-muted">Đã học {dates.filter((d) => studied.has(dateKey(d))).length} ngày</p>
          </div>
          <button type="button" aria-label="Tháng sau" disabled={back === 0} onClick={() => setBack(back - 1)} className={arrow}>
            <Icon name="chevron" />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-y-1.5">
          <Weekdays />
          {Array.from({ length: mondayIndex(first) }, (_, i) => (
            <span key={i} />
          ))}
          {dates.map((d) => (
            <Cell key={dateKey(d)} date={d} today={today} done={studied.has(dateKey(d))} />
          ))}
        </div>
        <button type="button" onClick={() => dialog.current?.close()} className="btn mt-4 w-full bg-page">
          Đóng
        </button>
      </div>
    </dialog>
  );
}
