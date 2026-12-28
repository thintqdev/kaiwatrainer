"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PHASES, phaseOf } from "@/lib/phases";
import { skinOfPhase } from "@/lib/skins";
import { isGold, shapeOf } from "@/lib/stamps";
import { isDue, useStore } from "@/lib/store";
import { activeDay, blockerOf, isDayOpen, learnedIn, neededIn } from "@/lib/unlock";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Ruby } from "./Ruby";
import { Stamp, StampSlot } from "./Stamp";

type DayInfo = { day: number; title: string };

/** Mỗi hàng ba ga, hàng lẻ chạy ngược lại nên đường ray nối thành hình rắn. */
const COLUMNS = [100 / 6, 50, 500 / 6];
const ROW = 152;
const NODE = 76;

const place = (i: number) => {
  const row = Math.floor(i / 3);
  return { x: COLUMNS[row % 2 ? 2 - (i % 3) : i % 3], y: row * ROW + NODE / 2 };
};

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

/** Đường ray của một chặng: ga đã thuộc mang con dấu, ga cuối là quà của Mochi. */
function Trail({ days, color }: { days: DayInfo[]; color: string }) {
  const s = useStore();
  const today = activeDay(s);
  const router = useRouter();
  const mochi = useRef<HTMLSpanElement>(null);
  const jump = useRef<Animation | null>(null);
  const [jumping, setJumping] = useState(false);
  // Rời trang hoặc đóng chặng giữa chừng thì thôi, không tự chuyển trang nữa.
  useEffect(() => () => jump.current?.cancel(), []);
  const stops = days.map((d, i) => ({ ...d, ...place(i) }));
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

  const gate = place(days.length);
  const height = gate.y - NODE / 2 + ROW - 8;
  const reward = skinOfPhase(phaseOf(days[0].day).from);
  const left = days.filter((d) => !s.learned[d.day]).length;
  // Bề ngang nhãn hẹp hơn một cột để hai nhãn cạnh nhau không dính
  const cell = "absolute flex w-[31%] -translate-x-1/2 flex-col items-center text-center";

  return (
    <div className="relative" style={{ height }}>
      {/* Khung vẽ co giãn theo chiều ngang, nét ray vẫn giữ nguyên độ dày */}
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" aria-hidden="true">
        {stops.map((a, i) => {
          const b = stops[i + 1] ?? gate;
          const d = `M${a.x} ${a.y}L${b.x} ${b.y}`;
          return (
            <g key={a.day}>
              <path d={d} stroke={s.learned[a.day] ? color : "var(--line)"} strokeWidth="12" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path d={d} stroke="var(--card)" strokeWidth="2.5" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>

      <ol>
        {stops.map((d, i) => {
          const learned = s.learned[d.day];
          const current = d.day === today;
          const open = isDayOpen(d.day, s.learned);
          const due = isDue(s, d.day);
          const style = { left: `${d.x}%`, top: d.y - NODE / 2 };
          const stop = (
            <>
              <span className="stop" style={{ width: NODE, height: NODE }}>
                {learned ? (
                  <Stamp day={d.day} gold={isGold(learned)} className="size-full" />
                ) : current ? (
                  <span className="size-full rounded-full border-6 bg-kin" style={{ borderColor: color }} />
                ) : (
                  <StampSlot shape={shapeOf(d.day)} text={String(d.day)} className="size-full" />
                )}
              </span>
              <span className="mt-1 rounded-lg bg-card px-1 text-[0.8125rem] leading-tight">
                <span className={`block text-xs font-semibold ${due ? "text-repeat" : current ? "text-shu" : "sr-only"}`}>
                  {current ? "Đang học" : due ? "Cần ôn" : `Ngày ${d.day}`}
                  {learned && <span className="sr-only">, đã thuộc</span>}
                  {!open && <span className="sr-only">, chưa mở</span>}
                </span>
                <span className={`line-clamp-3 font-semibold text-balance ${open ? "" : "text-muted"}`}>
                  <Ruby s={d.title} />
                </span>
              </span>
            </>
          );
          return (
            <li key={d.day}>
              {open ? (
                <Link href={`/day/${d.day}`} prefetch={false} onClick={(e) => jumpTo(e, i)} aria-current={current ? "step" : undefined} className={cell} style={style}>
                  {stop}
                </Link>
              ) : (
                <span className={cell} style={style}>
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
        className={`pointer-events-none absolute z-2 -ml-8 origin-bottom ${home < 0 ? "opacity-0" : ""}`}
        style={{ left: `${stops[Math.max(home, 0)].x}%`, top: stops[Math.max(home, 0)].y - NODE / 2 - 4 }}
      >
        <Mascot mood={jumping ? "cheer" : "hi"} className="w-16" />
      </span>
      <div className={cell} style={{ left: `${gate.x}%`, top: gate.y - NODE / 2 }}>
        <span className="grid place-items-end justify-center overflow-hidden rounded-2xl border-4 bg-kin" style={{ width: NODE, height: NODE, borderColor: color }}>
          <Mascot skin={reward.id} className={`mt-3 w-13 ${left ? "opacity-40 grayscale" : ""}`} />
        </span>
        <span className="mt-1 rounded-lg bg-card px-1 text-[0.8125rem] leading-tight">
          <span className="block font-semibold text-balance">{reward.name}</span>
          <span className="block text-xs text-muted">{left ? `Còn ${left} con dấu` : "Đã nhận"}</span>
        </span>
      </div>
    </div>
  );
}

/** Bản đồ 140 ga: mỗi giai đoạn là một tuyến, mở ra thành đường ray. */
export function Roadmap({ days }: { days: DayInfo[] }) {
  const s = useStore();
  const current = phaseOf(activeDay(s));
  // undefined: chưa bấm gì, mở chặng đang học. null: đã đóng hết.
  const [pick, setPick] = useState<number | null | undefined>(undefined);
  const open = pick === undefined ? current.from : pick;

  return (
    <section>
      <h2 className="heading mb-2">Bản đồ 140 ga</h2>
      <ol className="space-y-2.5">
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
                className="flex w-full items-center gap-3 px-3 py-3 text-left text-white disabled:cursor-not-allowed"
                style={{ backgroundColor: p.color }}
              >
                <span lang="ja" aria-hidden="true" className="font-ja grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl leading-none font-bold" style={{ color: p.color }}>
                  {p.kanji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-bold">{p.name}</span>
                  <span className="mt-0.5 block text-sm">
                    Ngày {p.from}–{p.to} · {blocker ? "Chưa mở" : `${done}/${list.length} con dấu`}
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
              <div id={`phase-${p.from}`} hidden={!on} className="reveal px-2 pt-5 pb-2 sm:px-6">
                {on && <Trail days={list} color={p.color} />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
