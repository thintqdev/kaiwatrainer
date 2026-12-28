import type { ReactNode } from "react";
import type { PHASES } from "@/lib/phases";
import { Ruby } from "./Ruby";

/** Số ga: ô vuông viền màu tuyến, ký hiệu ở trên, số ngày ở dưới. */
export function StationNumber({ day, phase }: { day: number; phase: (typeof PHASES)[number] }) {
  return (
    <span className="display grid w-15 shrink-0 justify-items-center rounded-2xl border-5 bg-white pt-1 pb-1.5 leading-none text-kon" style={{ borderColor: phase.color }}>
      <span lang="ja" aria-hidden="true" className="font-ja text-base leading-tight font-bold">
        {phase.kanji}
      </span>
      <span className={`leading-none ${day > 99 ? "text-lg" : "text-2xl"}`}>{day}</span>
    </span>
  );
}

/** Biển tên ga: tên bài ở giữa, vạch màu tuyến, hai ga bên cạnh ở dưới. */
export function StationSign({
  day,
  phase,
  title,
  as: Title = "h1",
  children,
  prev,
  next,
}: {
  day: number;
  phase: (typeof PHASES)[number];
  title: string;
  as?: "h1" | "p";
  children?: ReactNode;
  prev: ReactNode;
  next: ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-3.5 px-4 pt-4 pb-3.5">
        <StationNumber day={day} phase={phase} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted">
            <span className="sr-only">Ngày {day}, </span>
            {phase.name}
          </p>
          <Title className="display text-xl leading-snug text-balance sm:text-2xl">
            <Ruby s={title} />
          </Title>
          {children}
        </div>
      </div>
      <div className="relative h-3.5" style={{ backgroundColor: phase.color }}>
        <span className="absolute top-1/2 left-1/2 size-6 -translate-1/2 rounded-md border-5 bg-white" style={{ borderColor: phase.color }} />
      </div>
      <div className="grid min-h-12 grid-cols-2 gap-6 px-2 py-1 text-sm">
        <div className="min-w-0">{prev}</div>
        <div className="min-w-0 text-right">{next}</div>
      </div>
    </div>
  );
}
