"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { phaseOf } from "@/lib/phases";
import { useMounted } from "@/lib/season";
import { useStore } from "@/lib/store";
import { activeDay, blockerOf, isDayOpen, learnedIn, neededIn } from "@/lib/unlock";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";

/** Chặn bài chưa mở, kể cả khi vào thẳng bằng địa chỉ. Tiến độ chỉ có sau khi mount nên HTML tĩnh vẫn là bài học. */
export function DayGate({ day, children }: { day: number; children: ReactNode }) {
  const s = useStore();
  const mounted = useMounted();
  if (!mounted || isDayOpen(day, s.learned)) return children;

  const blocker = blockerOf(phaseOf(day), s.learned);
  const go = activeDay(s);
  return (
    <section className="card px-5 py-8 text-center">
      <Mascot className="mx-auto w-36" />
      <h1 className="heading mt-4 text-2xl!">Ngày {day} chưa mở</h1>
      <p className="mt-2 text-balance">
        {blocker
          ? `Thuộc ${neededIn(blocker)} ngày của chặng “${blocker.name}” để mở chặng tiếp theo. Bạn đã thuộc ${learnedIn(blocker, s.learned)} ngày.`
          : `Thuộc ngày ${day - 1} trước rồi mình mở ngày ${day} nhé.`}
      </p>
      <Link href={`/day/${go}`} className="btn mt-5 w-full bg-kin text-kon">
        Học ngày {go}
      </Link>
      <Link href="/" className="btn mt-2 w-full bg-page">
        Xem bản đồ
      </Link>
    </section>
  );
}

/** Ga bên cạnh trên biển tên ga, ngày chưa mở thì có ổ khoá. */
export function DayArrow({ day, title, side }: { day: number; title: string; side: "prev" | "next" }) {
  const { learned } = useStore();
  const open = isDayOpen(day, learned);
  const shape = `flex min-h-11 w-full items-center gap-1 px-1 text-muted ${side === "next" ? "flex-row-reverse" : ""}`;
  const body = (
    <>
      <Icon name={!open ? "lock" : side === "next" ? "chevron" : "back"} className="size-4.5" />
      <span className="truncate">{title}</span>
    </>
  );
  if (!open) {
    return (
      <span className={shape}>
        <span className="sr-only">Ngày {day} chưa mở: </span>
        {body}
      </span>
    );
  }
  return (
    <Link href={`/day/${day}`} aria-label={`Ngày ${day}: ${title}`} className={`${shape} font-semibold text-ink!`}>
      {body}
    </Link>
  );
}
