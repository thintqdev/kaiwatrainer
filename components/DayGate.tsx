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
      <h1 className="mt-4 text-2xl font-bold">Ngày {day} chưa mở</h1>
      <p className="mt-2 text-balance">
        {blocker
          ? `Thuộc ${neededIn(blocker)} ngày của chặng “${blocker.name}” để mở chặng tiếp theo. Bạn đã thuộc ${learnedIn(blocker, s.learned)} ngày.`
          : `Thuộc ngày ${day - 1} trước rồi mình mở ngày ${day} nhé.`}
      </p>
      <Link href={`/day/${go}`} className="btn mt-5 w-full bg-shu text-card">
        Học ngày {go}
      </Link>
      <Link href="/" className="btn mt-2 w-full bg-page">
        Xem lộ trình
      </Link>
    </section>
  );
}

/** Mũi tên sang ngày bên cạnh, ngày chưa mở thì thành ổ khoá. */
export function DayArrow({ day, icon }: { day: number; icon: "back" | "chevron" }) {
  const { learned } = useStore();
  const shape = "grid size-11 shrink-0 place-items-center rounded-full bg-page text-muted";
  if (!isDayOpen(day, learned)) {
    return (
      <span role="img" aria-label={`Ngày ${day} chưa mở`} className={`${shape} opacity-60`}>
        <Icon name="lock" />
      </span>
    );
  }
  return (
    <Link href={`/day/${day}`} aria-label={`Ngày ${day}`} className={shape}>
      <Icon name={icon} />
    </Link>
  );
}
