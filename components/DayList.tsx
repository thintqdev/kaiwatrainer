"use client";

import Link from "next/link";
import { useState } from "react";
import { phaseOf } from "@/lib/phases";
import { useMounted } from "@/lib/season";
import { dateKey, dueDays, markReviewed, useStore } from "@/lib/store";
import { activeDay } from "@/lib/unlock";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Roadmap } from "./Roadmap";
import { Ruby } from "./Ruby";
import { Stamp } from "./Stamp";
import { StationSign } from "./StationSign";
import { StudyCalendar } from "./StudyCalendar";
import { TrainWindow } from "./TrainWindow";
import { Wardrobe } from "./Wardrobe";

export function DayList({ days }: { days: { day: number; title: string }[] }) {
  const s = useStore();
  const today = activeDay(s);
  const title = (n: number) => days.find((d) => d.day === n)?.title ?? "";
  const learnedCount = Object.keys(s.learned).length;
  const due = dueDays(s);
  const mounted = useMounted();
  const [wardrobe, setWardrobe] = useState(false);
  const studiedToday = mounted && s.studied.includes(dateKey(new Date()));
  const greeting = !mounted
    ? "Chào bạn, mình là Mochi!"
    : due.length > 0
      ? `Có ${due.length} ngày cần ôn nè!`
      : studiedToday
        ? "Hôm nay bạn luyện rồi, giỏi quá!"
        : "Lên tàu đi lấy con dấu tiếp theo nào!";
  const neighbour = (n: number) => title(n) && <p className="truncate px-2 leading-10 text-muted">{title(n)}</p>;

  return (
    <div className="space-y-5">
      {/* Toa tàu vàng: cửa sổ, biển tên ga, nút lên tàu */}
      <section className="rounded-[2rem] bg-kin p-3 text-kon sm:p-4">
        <div className="relative h-44 overflow-hidden rounded-[1.4rem] sm:h-64">
          <TrainWindow />
          <div className="absolute bottom-0 left-3 flex items-end sm:left-8">
            <button type="button" onClick={() => setWardrobe(true)} aria-label="Mở tủ đồ của Mochi" className="-mb-1 shrink-0">
              <Mascot mood={studiedToday && due.length === 0 ? "cheer" : "hi"} className="w-30 sm:w-42" />
            </button>
            <p className="bubble mb-16 max-w-40 text-balance sm:mb-26 sm:max-w-52">{greeting}</p>
          </div>
          <button type="button" onClick={() => setWardrobe(true)} className="absolute right-2.5 bottom-2.5 min-h-11 rounded-full bg-kon px-4 text-sm font-semibold text-white">
            Tủ đồ
          </button>
        </div>
        <div className="mt-3 text-ink">
          <StationSign day={today} phase={phaseOf(today)} title={title(today)} prev={neighbour(today - 1)} next={neighbour(today + 1)} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link href={`/day/${today}`} className="btn btn-lg bg-kon text-white">
            Vào học
          </Link>
          <Link href={`/day/${today}/practice`} className="btn btn-lg bg-white text-kon">
            <Icon name="mic" />
            Luyện nói
          </Link>
        </div>
        <Link href="/stamps" className="mt-2 flex min-h-11 items-center gap-3 px-2 text-sm font-semibold">
          <progress className="bar bar-kon flex-1" max={days.length} value={learnedCount} aria-label="Số con dấu đã có" />
          {learnedCount}/{days.length} con dấu
          <Icon name="chevron" className="-ml-2 size-4" />
        </Link>
      </section>

      {wardrobe && <Wardrobe onClose={() => setWardrobe(false)} />}

      {due.length > 0 && (
        <section>
          <h2 className="heading mb-2">Vé ôn hôm nay ({due.length})</h2>
          <ul className="no-bar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4">
            {due.map((n) => (
              <li key={n} className={`ticket flex shrink-0 snap-start items-stretch overflow-hidden rounded-2xl bg-card ${due.length > 1 ? "w-[19rem]" : "w-full"}`}>
                <Link href={`/day/${n}/practice`} className="flex min-w-0 flex-1 items-center gap-2.5 py-3 pr-2 pl-3">
                  <Stamp day={n} className="size-14" />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">Ngày {n}</span>
                    <span className="line-clamp-2 leading-snug font-semibold">
                      <Ruby s={title(n)} />
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => markReviewed(n)}
                  aria-label={`Đánh dấu đã ôn ngày ${n}`}
                  className="w-26 shrink-0 border-l-2 border-dashed border-card bg-repeat font-bold text-card"
                >
                  Đã ôn
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <StudyCalendar />

      <Roadmap days={days} />
    </div>
  );
}
