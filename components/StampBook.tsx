"use client";

import Link from "next/link";
import { useState } from "react";
import { PHASES } from "@/lib/phases";
import { isGold, longestStreak, shapeOf, STREAK_STAMPS } from "@/lib/stamps";
import { REVIEW_AFTER, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Ruby } from "./Ruby";
import { Sheet } from "./Sheet";
import { Stamp, StampArt, StampSlot } from "./Stamp";

type DayInfo = { day: number; title: string };

/** Sổ sưu tầm: con dấu của 140 ngày và dấu thưởng chuỗi ngày học. */
export function StampBook({ days }: { days: DayInfo[] }) {
  const s = useStore();
  const [picked, setPicked] = useState<DayInfo | null>(null);
  const count = Object.keys(s.learned).length;
  const gold = Object.values(s.learned).filter(isGold).length;
  const best = longestStreak(s.studied);

  return (
    <div className="space-y-4">
      <header className="flex items-end gap-3 overflow-hidden rounded-[2rem] bg-kin px-5 pt-5 text-kon">
        <div className="min-w-0 flex-1 pb-5">
          <h1 className="heading">Sổ dấu</h1>
          <p className="display text-4xl leading-tight whitespace-nowrap sm:text-5xl">
            {count}
            <span className="text-lg">/{days.length}</span>
          </p>
          <p className="mt-1 text-[0.95rem] leading-snug">
            {gold > 0 ? `Trong đó có ${gold} dấu vàng.` : "Ôn đủ 3 lần thì con dấu hoá vàng."}
          </p>
        </div>
        <Mascot mood={count > 0 ? "cheer" : "hi"} className="w-26 sm:w-36" />
      </header>

      <section className="card p-4">
        <h2 className="heading text-lg!">Dấu học liền ngày</h2>
        <p className="text-sm text-muted">Chuỗi dài nhất của bạn: {best} ngày</p>
        <ul className="mt-3 grid grid-cols-3 gap-y-3 sm:grid-cols-6">
          {STREAK_STAMPS.map((k) => (
            <li key={k.days} className="flex flex-col items-center gap-1 text-sm font-semibold">
              {best >= k.days ? (
                <StampArt motif={k.motif} shape={k.shape} color={k.color} text={String(k.days)} gold className="size-20" />
              ) : (
                <StampSlot shape={k.shape} text={String(k.days)} className="size-20" />
              )}
              <span className={best >= k.days ? "" : "text-muted"}>
                {k.days} ngày<span className="sr-only">{best >= k.days ? ", đã có" : ", chưa có"}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {PHASES.map((p) => {
        const list = days.filter((d) => d.day >= p.from && d.day <= p.to);
        const done = list.filter((d) => s.learned[d.day]).length;
        return (
          <section key={p.from} className="card overflow-hidden">
            <h2 className="flex items-center justify-between gap-3 px-4 py-3 text-white" style={{ backgroundColor: p.color }}>
              <span className="display text-lg leading-snug">{p.name}</span>
              <span className="display shrink-0">
                {done}/{list.length}
              </span>
            </h2>
            <ul className="grid grid-cols-4 gap-1.5 p-3 sm:grid-cols-5 sm:gap-3 sm:p-5">
              {list.map((d) => (
                <li key={d.day}>
                  {s.learned[d.day] ? (
                    <button type="button" onClick={() => setPicked(d)} aria-label={`Con dấu ngày ${d.day}: ${d.title}`} className="block w-full transition active:scale-90">
                      <Stamp day={d.day} gold={isGold(s.learned[d.day])} className="w-full" />
                    </button>
                  ) : (
                    <>
                      <StampSlot shape={shapeOf(d.day)} text={String(d.day)} className="w-full" />
                      <span className="sr-only">Ngày {d.day}, chưa có dấu</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {picked && <StampDetail info={picked} onClose={() => setPicked(null)} />}
    </div>
  );
}

function StampDetail({ info, onClose }: { info: DayInfo; onClose: () => void }) {
  const l = useStore().learned[info.day];
  // Máy khác vừa bỏ dấu rồi đồng bộ sang
  if (!l) return null;
  const reviews = Math.min(l.reviews, REVIEW_AFTER.length);
  return (
    <Sheet label={`Con dấu ngày ${info.day}`} onClose={onClose}>
      <div className="text-center">
        <Stamp day={info.day} gold={isGold(l)} className="mx-auto size-56" />
        <h2 className="heading mt-3 text-2xl!">
          <Ruby s={info.title} />
        </h2>
        <p className="mt-1 text-muted">
          Ngày {info.day}, đóng dấu hôm {new Date(l.at).toLocaleDateString("vi-VN")}
        </p>
        <p className="mt-3 flex items-center justify-center gap-1.5 font-semibold">
          {REVIEW_AFTER.map((n, i) => (
            <span key={n} aria-hidden="true" className={`grid size-7 place-items-center rounded-full ${i < reviews ? "bg-kin text-kon" : "border-2 border-dashed border-line"}`}>
              {i < reviews && <Icon name="check" className="size-4" />}
            </span>
          ))}
          <span className="ml-1">{isGold(l) ? "Dấu vàng, đã ôn đủ" : `Đã ôn ${reviews}/${REVIEW_AFTER.length} lần`}</span>
        </p>
      </div>
      <Link href={`/day/${info.day}/practice`} className="btn btn-lg mt-5 w-full bg-repeat text-card">
        <Icon name="mic" />
        Luyện nói lại
      </Link>
      <button type="submit" className="btn mt-2 w-full bg-page">
        Đóng
      </button>
    </Sheet>
  );
}
