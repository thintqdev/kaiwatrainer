"use client";

import Link from "next/link";
import { useState } from "react";
import { phaseOf } from "@/lib/phases";
import { useMounted } from "@/lib/season";
import { dateKey, dueDays, markReviewed, useStore } from "@/lib/store";
import { activeDay } from "@/lib/unlock";
import { FujiScene } from "./Decor";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Roadmap } from "./Roadmap";
import { Ruby } from "./Ruby";
import { StudyCalendar } from "./StudyCalendar";
import { Wardrobe } from "./Wardrobe";

export function DayList({ days }: { days: { day: number; title: string }[] }) {
  const s = useStore();
  const today = activeDay(s);
  const title = (n: number) => days.find((d) => d.day === n)?.title ?? "";
  const learnedCount = Object.keys(s.learned).length;
  const due = dueDays(s);
  const currentPhase = phaseOf(today);
  const mounted = useMounted();
  const [wardrobe, setWardrobe] = useState(false);
  const studiedToday = mounted && s.studied.includes(dateKey(new Date()));
  const greeting = !mounted
    ? "Chào bạn, mình là Mochi!"
    : due.length > 0
      ? `Có ${due.length} ngày cần ôn nè!`
      : studiedToday
        ? "Hôm nay bạn luyện rồi, giỏi quá!"
        : "Mình cùng nói tiếng Nhật nhé!";

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-3xl bg-ai text-white shadow-lg shadow-ai/25">
        <div className="relative">
          <FujiScene />
          <div className="absolute bottom-0 left-3 flex items-end sm:left-8">
            <button type="button" onClick={() => setWardrobe(true)} aria-label="Mở tủ đồ của Mochi" className="-mb-1 shrink-0">
              <Mascot mood={studiedToday && due.length === 0 ? "cheer" : "hi"} className="w-28 sm:w-40" />
            </button>
            <p className="bubble text-balance mb-14 max-w-44 sm:mb-24">{greeting}</p>
          </div>
          <button type="button" onClick={() => setWardrobe(true)} className="absolute right-3 bottom-2 min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-[#223d84] shadow-md sm:right-8">
            Tủ đồ
          </button>
        </div>
        <div className="seigaiha px-5 pt-4 pb-5 sm:px-8">
          <h1 className="font-semibold text-white/90">Học tiếp ngày {today}</h1>
          <p className="mt-0.5 text-3xl leading-tight font-bold text-balance">
            <Ruby s={title(today)} />
          </p>
          <p className="mt-1 text-white/90">{currentPhase.name}</p>
          <div className="mt-4 grid grid-cols-[2fr_3fr] gap-3">
            <Link href={`/day/${today}`} className="btn bg-[#cf3f29] text-white">
              Vào học
            </Link>
            <Link href={`/day/${today}/practice`} className="btn bg-white text-[#223d84]">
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

      {wardrobe && <Wardrobe onClose={() => setWardrobe(false)} />}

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

      <Roadmap days={days} />
    </div>
  );
}
