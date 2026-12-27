"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PHASES, phaseOf } from "@/lib/phases";
import { skinOfPhase } from "@/lib/skins";
import { isDue, useStore } from "@/lib/store";
import { activeDay, blockerOf, isDayOpen, learnedIn, neededIn } from "@/lib/unlock";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Ruby } from "./Ruby";

type DayInfo = { day: number; title: string };

/** Vị trí ngang (%) của từng chặng, lặp lại thành đường uốn lượn. */
const WAVE = [14, 32, 68, 86, 68, 32];
const ROW = 92;
const NODE = 60;
/** Chỗ trống phía trên ngày đang học để Mochi đứng. */
const MASCOT_ROOM = 62;

type Point = { x: number; y: number };

/** Các điểm Mochi đặt chân: đi dọc đường, tối đa 4 bước để không phải chờ lâu. */
function footholds(stops: Point[], from: number, to: number) {
  const steps = Math.min(4, Math.abs(to - from));
  return Array.from({ length: steps }, (_, i) => stops[Math.round(from + ((to - from) * (i + 1)) / steps)]);
}

/** Mỗi bước là một vòng cung, chạm đất thì nhún. Toạ độ tính bằng px so với chỗ Mochi đang đứng. */
function hopFrames(points: Point[]): Keyframe[] {
  const at = (p: Point, scale = "1 1") => `translate(${p.x}px, ${p.y}px) scale(${scale.replace(" ", ", ")})`;
  const frames: Keyframe[] = [{ transform: at({ x: 0, y: 0 }, "1.12 0.85"), easing: "ease-out" }];
  let prev: Point = { x: 0, y: 0 };
  for (const p of points) {
    const top = { x: (prev.x + p.x) / 2, y: Math.min(prev.y, p.y) - 44 };
    frames.push({ transform: at(top, "0.95 1.08"), easing: "ease-in" }, { transform: at(p, "1.15 0.82"), easing: "ease-out" });
    prev = p;
  }
  frames.push({ transform: at(prev) });
  return frames;
}

function Torii({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 80 64" className={`w-20 ${done ? "text-shu" : "text-muted"}`} fill="currentColor" aria-hidden="true">
      <path d="M2 4q38 10 76 0l-3 11q-35 6-70 0Z" />
      <rect x="10" y="25" width="60" height="6" rx="1" />
      <rect x="36" y="14" width="8" height="12" />
      <path d="M18 14h8l-2 50h-9ZM54 14h8l3 50h-9Z" />
    </svg>
  );
}

/** Con đường của một giai đoạn. */
function Trail({ days, color }: { days: DayInfo[]; color: string }) {
  const s = useStore();
  const today = activeDay(s);
  const router = useRouter();
  const mochi = useRef<HTMLSpanElement>(null);
  const jump = useRef<Animation | null>(null);
  const [jumping, setJumping] = useState(false);
  // Rời trang hoặc đóng chặng giữa chừng thì thôi, không tự chuyển trang nữa.
  useEffect(() => () => jump.current?.cancel(), []);
  let y = 8;
  const stops = days.map((d, i) => {
    if (d.day === today) y += MASCOT_ROOM;
    const stop = { ...d, x: WAVE[i % WAVE.length], y: y + NODE / 2 };
    y += ROW;
    return stop;
  });
  const home = stops.findIndex((d) => d.day === today);

  const jumpTo = (e: MouseEvent, to: number) => {
    // Mở tab mới, hoặc máy đặt giảm chuyển động: để liên kết chạy như thường.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!mochi.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (jump.current) return;

    const el = mochi.current;
    const start = stops[Math.max(home, 0)];
    const width = el.offsetParent!.clientWidth;
    const px = (p: Point) => ({ x: ((p.x - start.x) / 100) * width, y: p.y - start.y });
    const href = `/day/${stops[to].day}`;
    router.prefetch(href);

    let frames: Keyframe[];
    if (home < 0) {
      // Mochi đang ở chặng khác: rơi từ trên xuống bài được chọn.
      const p = px(stops[to]);
      frames = [
        { transform: `translate(${p.x}px, ${p.y - 150}px)`, opacity: 0, easing: "ease-in" },
        { transform: `translate(${p.x}px, ${p.y}px) scale(1.15, 0.82)`, opacity: 1, offset: 0.75, easing: "ease-out" },
        { transform: `translate(${p.x}px, ${p.y}px)`, opacity: 1 },
      ];
    } else {
      frames = hopFrames(home === to ? [{ x: 0, y: 0 }] : footholds(stops, home, to).map(px));
    }
    const hops = home < 0 ? 1 : Math.max(1, Math.min(4, Math.abs(to - home)));
    jump.current = el.animate(frames, { duration: 260 + hops * 230, fill: "forwards" });
    jump.current.onfinish = () => router.push(href);
    setJumping(true);
  };

  const gate = { x: 50, y: y + 68 };
  const height = y + 104;
  const reward = skinOfPhase(phaseOf(days[0].day).from).name;
  const complete = days.every((d) => s.learned[d.day]);

  return (
    <div className="relative" style={{ height }}>
      {/* Khung vẽ co giãn theo chiều ngang, nét đường vẫn giữ nguyên độ dày */}
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" strokeLinecap="round" aria-hidden="true">
        {stops.map((a, i) => {
          const b = stops[i + 1] ?? gate;
          const mid = (a.y + b.y) / 2;
          const d = `M${a.x} ${a.y}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
          const walked = !!s.learned[a.day];
          return (
            <g key={a.day}>
              <path d={d} stroke={walked ? color : "var(--line)"} strokeWidth="16" vectorEffect="non-scaling-stroke" />
              <path d={d} stroke="var(--card)" strokeWidth="2" strokeDasharray="6 9" opacity="0.8" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>

      <ol>
        {stops.map((d, i) => {
          const learned = !!s.learned[d.day];
          const current = d.day === today;
          const open = isDayOpen(d.day, s.learned);
          const due = isDue(s, d.day);
          const labelRight = d.x < 50;
          const edge = `calc(${labelRight ? d.x : 100 - d.x}% - ${NODE / 2}px)`;
          const className = `trail-stop absolute flex items-center gap-3 ${labelRight ? "right-0" : "left-0 flex-row-reverse text-right"}`;
          const style = { top: d.y - NODE / 2, height: NODE, [labelRight ? "left" : "right"]: edge };
          const stop = (
            <>
              <span
                className="trail-node"
                data-state={current ? "current" : learned ? "learned" : undefined}
                style={{ width: NODE, height: NODE - 6, "--node": color } as React.CSSProperties}
              >
                {learned ? (
                  <span lang="ja" aria-hidden="true" className="mincho text-2xl leading-none">済</span>
                ) : open ? (
                  <span className="text-xl tabular-nums">{d.day}</span>
                ) : (
                  <Icon name="lock" className="size-6 opacity-70" />
                )}
              </span>
              <span className="min-w-0 rounded-lg bg-card/85 px-1">
                <span className={`block text-xs font-semibold ${due ? "text-repeat" : current ? "text-shu" : "text-muted"}`}>
                  Ngày {d.day}
                  {current ? " · Đang học" : due ? " · Cần ôn" : ""}
                  {learned && <span className="sr-only">, đã thuộc</span>}
                  {!open && <span className="sr-only">, chưa mở</span>}
                </span>
                <span className={`line-clamp-2 text-[0.95rem] leading-snug font-semibold ${open ? "" : "text-muted"}`}>
                  <Ruby s={d.title} />
                </span>
              </span>
            </>
          );
          return (
            <li key={d.day}>
              {open ? (
                <Link href={`/day/${d.day}`} prefetch={false} onClick={(e) => jumpTo(e, i)} aria-current={current ? "step" : undefined} className={className} style={style}>
                  {stop}
                </Link>
              ) : (
                <span className={className} style={style}>
                  {stop}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {/* Không ở chặng này thì ẩn sẵn, chờ nhảy vào */}
      <span
        ref={mochi}
        className={`pointer-events-none absolute z-2 origin-bottom -translate-x-1/2 ${home < 0 ? "opacity-0" : ""}`}
        style={{ left: `${stops[Math.max(home, 0)].x}%`, top: stops[Math.max(home, 0)].y - NODE / 2 - MASCOT_ROOM + 2 }}
      >
        <Mascot mood={jumping ? "cheer" : "hi"} className="w-17" />
      </span>
      <div className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: "50%", top: y + 6 }}>
        <Torii done={complete} />
        <p className="mt-1 text-xs font-semibold whitespace-nowrap text-muted">
          {complete ? `Đã mở bộ “${reward}”` : `Còn ${days.filter((d) => !s.learned[d.day]).length} ngày để mở bộ “${reward}”`}
        </p>
      </div>
    </div>
  );
}

/** Lộ trình 140 ngày: mỗi giai đoạn là một chặng, mở ra thành con đường. */
export function Roadmap({ days }: { days: DayInfo[] }) {
  const s = useStore();
  const current = phaseOf(activeDay(s));
  // undefined: chưa bấm gì, mở chặng đang học. null: đã đóng hết.
  const [pick, setPick] = useState<number | null | undefined>(undefined);
  const open = pick === undefined ? current.from : pick;

  return (
    <section>
      <h2 className="heading mb-3">Lộ trình 140 ngày</h2>
      <ol className="space-y-3">
        {PHASES.map((p) => {
          const blocker = blockerOf(p, s.learned);
          // Chặng khoá vẫn xem lại được nếu đã có ngày thuộc từ trước.
          const locked = !!blocker && learnedIn(p, s.learned) === 0;
          const on = p.from === open && !locked;
          const list = days.filter((d) => d.day >= p.from && d.day <= p.to);
          const done = list.filter((d) => s.learned[d.day]).length;
          return (
            <li key={p.from} className="card overflow-hidden">
              <button
                type="button"
                disabled={locked}
                aria-expanded={on}
                aria-controls={`phase-${p.from}`}
                onClick={() => setPick(on ? null : p.from)}
                className="shippo flex w-full items-center gap-3 px-3 py-3 text-left text-white disabled:cursor-not-allowed disabled:saturate-[0.35]"
                style={{ backgroundColor: p.color }}
              >
                <span lang="ja" aria-hidden="true" className="mincho grid size-12 shrink-0 place-items-center rounded-full bg-white text-2xl leading-none font-bold" style={{ color: p.color }}>
                  {p.kanji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-bold">{p.name}</span>
                  <span className="mt-0.5 block text-sm">
                    Ngày {p.from}–{p.to} · {blocker ? "Chưa mở" : `${done}/${list.length} đã thuộc`}
                  </span>
                  {blocker ? (
                    // Chỉ chặng kế tiếp mới ghi còn thiếu bao nhiêu
                    blocker.to + 1 === p.from && (
                      <span className="block text-sm font-semibold">
                        Thuộc thêm {neededIn(blocker) - learnedIn(blocker, s.learned)} ngày để mở
                      </span>
                    )
                  ) : (
                    <progress className="bar bar-hero mt-1.5 h-1.5!" max={list.length} value={done} aria-hidden="true" />
                  )}
                </span>
                <Icon name={locked ? "lock" : "chevron"} className={`size-5 transition-transform ${locked ? "" : on ? "-rotate-90" : "rotate-90"}`} />
              </button>
              <div id={`phase-${p.from}`} hidden={!on} className="reveal px-4 py-5 sm:px-10">
                {on && <Trail days={list} color={p.color} />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
