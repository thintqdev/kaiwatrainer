import type { ReactNode } from "react";
import { phaseOf } from "@/lib/phases";
import { motifOf, shapeOf, tiltOf, type Shape } from "@/lib/stamps";
import { Blossom } from "./Decor";

const INK = "#2b2f55";
const RED = "#e2483d";
const WHITE = "#ffffff";
const GOLD = "#ffc62e";
const GREEN = "#3a9d5d";
const BLUE = "#2f7fd6";
const PINK = "#f58bb0";
const BROWN = "#8f5a3c";
const CREAM = "#fff1d6";
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Mỗi hình vẽ quanh gốc toạ độ, nằm gọn trong khoảng ±24. */
const MOTIFS: Record<string, ReactNode> = {
  onigiri: (
    <g>
      <path d="M0-21C5-21 23 9 22 14S16 20 0 20-21 19-22 14-5-21 0-21Z" fill={WHITE} />
      <path d="M-9 4H9V20H-9Z" fill={INK} />
      <circle cx="0" cy="-7" r="4" fill={RED} />
    </g>
  ),
  torii: (
    <g fill={RED}>
      <path d="M-24-19Q0-12 24-19L22-11Q0-5-22-11Z" />
      <path d="M-19-4H19V2H-19ZM-3-9H3V-3H-3ZM-15-10H-9L-11 21H-18ZM9-10H15L18 21H11Z" />
    </g>
  ),
  fuji: (
    <g>
      <circle cx="13" cy="-13" r="8" fill={RED} />
      <path d="M-25 18C-14 10-8-6-5-14H5C8-6 14 10 25 18Z" fill={BLUE} />
      <path d="M-5-14H5C7-9 9-4 12 2L6-1 2 5-3-1-7 4-12 2C-9-4-7-9-5-14Z" fill={WHITE} />
    </g>
  ),
  daruma: (
    <g>
      <path d="M0-22C16-22 23-8 22 4S13 21 0 21-21 16-22 4-16-22 0-22Z" fill={RED} />
      <path d="M0-12C10-14 16-8 15-1S8 9 0 8-14 6-15-1-10-14 0-12Z" fill={CREAM} />
      <path d="M-11-6Q-7-10-3-6M11-6Q7-10 3-6M-3 4Q0 6 3 4" stroke={INK} strokeWidth="2.4" {...line} />
      <circle cx="-7" cy="-1" r="2.6" fill={INK} />
      <circle cx="7" cy="-1" r="2.6" fill={INK} />
      <path d="M-7 13H7M-4 17H4" stroke={GOLD} strokeWidth="2.6" {...line} />
    </g>
  ),
  train: (
    <g>
      <path d="M-11 15-17 23M11 15 17 23" stroke={INK} strokeWidth="3" {...line} />
      <rect x="-16" y="-21" width="32" height="37" rx="7" fill={GREEN} />
      <rect x="-12" y="-15" width="24" height="14" rx="3" fill={WHITE} />
      <path d="M0-15V-1" stroke={GREEN} strokeWidth="2" />
      <path d="M-16 4H16" stroke={GOLD} strokeWidth="3.5" />
      <circle cx="-9" cy="10.5" r="2.6" fill={WHITE} />
      <circle cx="9" cy="10.5" r="2.6" fill={WHITE} />
    </g>
  ),
  shinkansen: (
    <g>
      <path d="M-24 9V-9H0C12-9 21 0 24 9Z" fill={WHITE} />
      <path d="M-24 9V3H21Q23 6 24 9Z" fill={BLUE} />
      <path d="M2-5C9-4 13-1 15 1H4Q2 1 2-1Z" fill={INK} />
      <path d="M-20-4H-15V0H-20ZM-12-4H-7V0H-12ZM-4-4H-1V0H-4Z" fill={INK} />
      <path d="M-24 14H24" stroke={INK} strokeWidth="3" {...line} />
    </g>
  ),
  lantern: (
    <g>
      <path d="M0-24V-18M0 17V24" stroke={INK} strokeWidth="3" {...line} />
      <ellipse rx="19" ry="16" fill={RED} />
      <path d="M-18-5Q0-1 18-5M-18 5Q0 9 18 5" stroke={GOLD} strokeWidth="2.2" {...line} />
      <path d="M-9-18H9V-13H-9ZM-9 13H9V18H-9Z" fill={INK} />
    </g>
  ),
  ramen: (
    <g>
      <path d="M6-5 21-23M11-4 25-19" stroke={BROWN} strokeWidth="2.6" {...line} />
      <ellipse cy="-2" rx="22" ry="7" fill={GOLD} />
      <path d="M-14-2Q-10-6-6-2T2-2" stroke={WHITE} strokeWidth="2.4" {...line} />
      <circle cx="-3" cy="-5" r="4" fill={WHITE} />
      <circle cx="-3" cy="-5" r="1.7" fill={PINK} />
      <path d="M-23-1Q0 9 23-1C22 12 13 19 8 20H-8C-13 19-22 12-23-1Z" fill={RED} />
      <path d="M-17 9Q0 15 17 9" stroke={WHITE} strokeWidth="2" {...line} />
    </g>
  ),
  tea: (
    <g>
      <path d="M-6-14Q-9-18-6-22M5-14Q2-18 5-22" stroke={INK} strokeWidth="2.6" {...line} />
      <path d="M-16-8H16L13 17Q12 21 8 21H-8Q-12 21-13 17Z" fill={BLUE} />
      <ellipse cy="-8" rx="16" ry="4.5" fill={GREEN} />
      <path d="M-14 6Q-9 1-5 6T5 6 14 6" stroke={WHITE} strokeWidth="2.4" {...line} />
    </g>
  ),
  wave: (
    <g>
      <circle cx="12" cy="-14" r="7" fill={RED} />
      <path d="M-24 19C-24-6-12-18 2-15 9-13 12-7 9-3 5-9-3-6-2 2S14 12 24 8V19Z" fill={BLUE} />
      <path d="M-19 14C-18 0-12-9-3-10M-10 15C-10 10-9 6-7 4M2 15Q12 17 20 13" stroke={WHITE} strokeWidth="2.4" {...line} />
    </g>
  ),
  crane: (
    <g>
      <path d="M-2 6-23-14 4-5Z" fill={RED} />
      <path d="M-2 6 8-23 15 1Z" fill="#f2766d" />
      <path d="M-14 16-2 0 15 1 3 15Z" fill={RED} />
      <path d="M12 3 23-9 25-2 20-3 9 11Z" fill="#c9342b" />
      <path d="M-24 15-6 5-2 12Z" fill="#c9342b" />
    </g>
  ),
  koi: (
    <g transform="rotate(-24)">
      <path d="M-13 0-25-11Q-20 0-25 11Z" fill={RED} />
      <path d="M-4-8-1-17 8-9ZM-4 8-1 17 8 9Z" fill={PINK} />
      <path d="M-16 0C-8-13 12-14 23 0 12 14-8 13-16 0Z" fill={WHITE} />
      <path d="M-9-6C-3-11 3-11 4-7S-3 3-8 2ZM8 3Q14 0 16 6 11 9 8 8Z" fill={RED} />
      <circle cx="16" cy="-3" r="2" fill={INK} />
    </g>
  ),
  taiyaki: (
    <g>
      <path d="M-12 0-24-12Q-26 0-24 12Z" fill="#c9803a" />
      <path d="M-16 0C-9-16 14-17 23-1 15 16-9 16-16 0Z" fill="#dd9a4c" />
      <path d="M10-9Q5 0 10 9M-6-7Q-2-3-6 0M1-8Q5-4 1 0M-6 1Q-2 5-6 8M1 1Q5 5 1 8" stroke="#8f5320" strokeWidth="2.2" {...line} />
      <circle cx="15" cy="-3" r="2.2" fill={INK} />
    </g>
  ),
  dango: (
    <g transform="rotate(28)">
      <path d="M0-24V25" stroke={BROWN} strokeWidth="3" {...line} />
      <circle cy="-15" r="8.5" fill={PINK} />
      <circle cy="-1" r="8.5" fill={WHITE} />
      <circle cy="13" r="8.5" fill="#7cc36a" />
    </g>
  ),
  umbrella: (
    <g>
      <path d="M0-22V16Q0 22 6 21T10 15" stroke={INK} strokeWidth="3" {...line} />
      <path d="M-23 3C-22-28 22-28 23 3Q17-2 12 3 6-2 0 3-6-2-12 3-17-2-23 3Z" fill={RED} />
      <path d="M-12 3C-11-12-5-18 0-20 5-18 11-12 12 3 6-2 0 3-6-2-12 3Z" fill={GOLD} />
    </g>
  ),
  fan: (
    <g>
      <path d="M0 6V24" stroke={BROWN} strokeWidth="5" {...line} />
      <circle cy="-5" r="19" fill={WHITE} />
      <path d="M-19-5A19 19 0 0 0 19-5Q9-12 0-5T-19-5Z" fill={BLUE} />
      <circle cx="6" cy="-13" r="5" fill={RED} />
    </g>
  ),
  bell: (
    <g>
      <path d="M0-24V-18M0-3V6" stroke={INK} strokeWidth="2.5" {...line} />
      <path d="M-16 0C-19-24 19-24 16 0Q0 6-16 0Z" fill="#8fd3ee" />
      <circle cx="-6" cy="-8" r="3.5" fill={RED} />
      <circle cx="5" cy="-6" r="3" fill={PINK} />
      <path d="M-6 7H6V24H-6Z" fill={GOLD} />
      <path d="M0 11V19" stroke={RED} strokeWidth="2.5" {...line} />
    </g>
  ),
  sushi: (
    <g>
      <rect x="-21" y="0" width="42" height="16" rx="8" fill={WHITE} />
      <path d="M-24 4C-23-12-8-15 4-14S24-8 24 4Q12-1 0 1T-24 4Z" fill="#ff8a5c" />
      <path d="M-13-9-9-1M-2-13 2-1M10-12 14-2" stroke={WHITE} strokeWidth="2.6" {...line} />
    </g>
  ),
  cat: (
    <g>
      <path d="M-19-4V-22L-8-15H8L19-22V-4C20 11 12 17 0 17S-20 11-19-4Z" fill={WHITE} />
      <path d="M-15-15V-10L-10-13ZM15-15V-10L10-13Z" fill={PINK} />
      <path d="M-12-2Q-8-7-4-2M12-2Q8-7 4-2M-4 6Q-2 9 0 6 2 9 4 6" stroke={INK} strokeWidth="2.4" {...line} />
      <path d="M-13 15Q0 21 13 15" stroke={RED} strokeWidth="4" {...line} />
      <circle cy="20" r="4" fill={GOLD} />
    </g>
  ),
  laptop: (
    <g>
      <rect x="-18" y="-17" width="36" height="26" rx="3" fill={INK} />
      <path d="M-8-9-13-4-8 1M8-9 13-4 8 1M2-10-2 2" stroke={GOLD} strokeWidth="2.6" {...line} />
      <path d="M-24 11H24L21 17H-21Z" fill={WHITE} />
    </g>
  ),
  sakura: (
    <g>
      <Blossom x={-3} y={3} r={19} fill={PINK} />
      <Blossom x={16} y={-15} r={8} fill={WHITE} />
    </g>
  ),
  paw: (
    <g fill="#e8954a">
      <path d="M0-1C9-1 15 8 14 14S6 20 0 18-13 20-14 14-9-1 0-1Z" />
      <ellipse cx="-17" cy="-3" rx="5" ry="6.5" />
      <ellipse cx="17" cy="-3" rx="5" ry="6.5" />
      <ellipse cx="-7" cy="-14" rx="5" ry="7" />
      <ellipse cx="7" cy="-14" rx="5" ry="7" />
    </g>
  ),
  castle: (
    <g>
      <path d="M-20 21-16 11H16L20 21Z" fill="#8a93b8" />
      <path d="M-14-1H14V11H-14ZM-9-14H9V-4H-9Z" fill={WHITE} />
      <path d="M-22 1Q-14-1-12-6H12Q14-1 22 1ZM-16-12Q-8-15-6-22H6Q8-15 16-12Z" fill={INK} />
      <path d="M-7 4V8M0 4V8M7 4V8M-3-10V-8M3-10V-8" stroke={INK} strokeWidth="2.6" {...line} />
    </g>
  ),
  moon: (
    <g>
      <circle cx="3" cy="-3" r="18" fill={GOLD} />
      <circle cx="8" cy="-9" r="3" fill="#eeaa12" />
      <circle cx="-3" cy="-7" r="2" fill="#eeaa12" />
      <rect x="-24" y="4" width="32" height="7" rx="3.5" fill={WHITE} />
      <rect x="-8" y="12" width="30" height="7" rx="3.5" fill={WHITE} />
    </g>
  ),
  bubble: (
    <g>
      <path d="M-23-14Q-23-20-17-20H5Q11-20 11-14V-5Q11 1 5 1H-9L-17 8V1Q-23 1-23-5Z" fill={BLUE} />
      <path d="M-6 4Q-6-2 0-2H17Q23-2 23 4V11Q23 17 17 17V23L9 17H0Q-6 17-6 11Z" fill={GOLD} />
      <path d="M-16-12H3M-16-6H-8M2 5H15M2 11H10" stroke={WHITE} strokeWidth="2.6" {...line} />
    </g>
  ),
  camera: (
    <g>
      <path d="M-10-12-6-19H6L10-12Z" fill={INK} />
      <rect x="-23" y="-13" width="46" height="31" rx="5" fill={INK} />
      <path d="M-23-4H23V7H-23Z" fill={RED} />
      <circle cy="2" r="12" fill={WHITE} />
      <circle cy="2" r="7.5" fill={BLUE} />
      <circle cx="-2.5" cy="-1" r="2.2" fill={WHITE} />
    </g>
  ),
  book: (
    <g>
      <path d="M0-13Q-10-20-24-16V15Q-10 11 0 18 10 11 24 15V-16Q10-20 0-13Z" fill={GREEN} />
      <path d="M0-11Q-9-17-20-14V10Q-9 8 0 13 9 8 20 10V-14Q9-17 0-11Z" fill={WHITE} />
      <path d="M0-11V13M-15-7-5-5M-15 0-5 2M15-7 5-5M15 0 5 2" stroke={GREEN} strokeWidth="2.2" {...line} />
    </g>
  ),
  kokeshi: (
    <g>
      <path d="M-11-1H11L13 20Q0 25-13 20Z" fill={RED} />
      <Blossom x={0} y={12} r={7} fill={WHITE} />
      <circle cy="-11" r="13" fill={CREAM} />
      <path d="M-13-10C-13-29 13-29 13-10Q8-17 0-17T-13-10Z" fill={INK} />
      <path d="M-7-8H-4M4-8H7M-2-3Q0-1 2-3" stroke={INK} strokeWidth="2.2" {...line} />
    </g>
  ),
  bonsai: (
    <g>
      <path d="M1 12C6 4-7 1-1-9M2 4 13-2" stroke={BROWN} strokeWidth="4.5" {...line} />
      <ellipse cx="-4" cy="-13" rx="15" ry="8" fill={GREEN} />
      <ellipse cx="14" cy="-4" rx="10" ry="6" fill="#5dbb72" />
      <ellipse cx="-14" cy="-3" rx="9" ry="5.5" fill="#5dbb72" />
      <path d="M-17 11H17L13 21H-13Z" fill={BLUE} />
    </g>
  ),
  star: (
    <g>
      <path d="M0-22 6-8 21-7 9 3 13 18 0 10-13 18-9 3-21-7-6-8Z" fill={GOLD} stroke={GOLD} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-6-1Q-4-4-2-1M6-1Q4-4 2-1M-3 4Q0 7 3 4" stroke={INK} strokeWidth="2.2" {...line} />
    </g>
  ),
};

/** Đường viền tính theo góc, làm tròn 1 chữ số để chuỗi ngắn. */
function outline(radius: (a: number) => number) {
  let d = "";
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60;
    const r = radius(a);
    d += `${i ? "L" : "M"}${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}
/** Đa giác đều, chuẩn p để bo góc. */
const polygon = (n: number, r: number, turn = 0) =>
  outline((a) => {
    const step = (2 * Math.PI) / n;
    const x = ((((a + turn) % step) + step) % step) - step / 2;
    return Math.min(r / Math.cos(x), r * 1.09);
  });

const OUTLINES: Record<Shape, string> = {
  scallop: outline((a) => 45 + 2.4 * Math.cos(a * 16)),
  circle: outline(() => 46),
  octagon: polygon(8, 44),
  flower: outline((a) => 43.5 + 4 * Math.cos(a * 6)),
  square: outline((a) => Math.min(39.5 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), 49)),
  hexagon: polygon(6, 43.5, Math.PI / 6),
};

/** Nền trong của con dấu, đi vòng để trang sổ nhiều màu. */
const PAPERS = ["#ffe58a", "#cdeafd", "#ffd9e6", "#d5f3d3", "#fff1d6", "#e5dbfd"];

type StampProps = { motif: string; shape: Shape; color: string; text: string; paper?: string; gold?: boolean; tilt?: number; className?: string };

/** Con dấu kiểu ga tàu: khung màu tuyến, hình ở giữa, số ở dải dưới. */
export function StampArt({ motif, shape, color, text, paper = PAPERS[0], gold = false, tilt = 0, className = "" }: StampProps) {
  const rim = gold ? GOLD : WHITE;
  return (
    <svg viewBox="-52 -52 104 104" className={`shrink-0 ${className}`} style={{ rotate: `${tilt}deg` }} aria-hidden="true">
      <path d={OUTLINES[shape]} fill={color} stroke={rim} strokeWidth="6" strokeLinejoin="round" />
      <circle cy="-3" r="33.5" fill={paper} />
      <g transform="translate(0 -6) scale(1.04)">{MOTIFS[motif]}</g>
      <rect x="-20" y="22" width="40" height="19" rx="9.5" fill={gold ? GOLD : color} stroke={gold ? color : WHITE} strokeWidth="2.5" />
      <text y="36.5" textAnchor="middle" className="display" fontSize="14" fill={gold ? INK : WHITE}>
        {text}
      </text>
    </svg>
  );
}

/** Con dấu của một ngày học. */
export function Stamp({ day, gold, tilt = true, className }: { day: number; gold?: boolean; tilt?: boolean; className?: string }) {
  return (
    <StampArt
      motif={motifOf(day)}
      shape={shapeOf(day)}
      color={phaseOf(day).color}
      paper={PAPERS[(day * 7 + Math.floor(day / 6)) % PAPERS.length]}
      text={String(day)}
      gold={gold}
      tilt={tilt ? tiltOf(day) : 0}
      className={className}
    />
  );
}

/** Ô trống chờ đóng dấu, đúng khung của con dấu sẽ nhận. */
export function StampSlot({ shape, text, className = "" }: { shape: Shape; text: string; className?: string }) {
  return (
    <svg viewBox="-52 -52 104 104" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={OUTLINES[shape]} fill="var(--slot)" stroke="var(--slot-line)" strokeWidth="2.5" strokeDasharray="6 5" />
      <text y="9" textAnchor="middle" className="display" fontSize="25" fill="var(--muted)">
        {text}
      </text>
    </svg>
  );
}
