"use client";

import { useEffect } from "react";
import { useMounted, useSeason, type Season } from "@/lib/season";
import { Blossom } from "./Decor";

const FALLING = [
  { left: "6%", size: 13, time: 19, delay: -1 },
  { left: "17%", size: 10, time: 25, delay: -5 },
  { left: "31%", size: 12, time: 22, delay: -3 },
  { left: "48%", size: 9, time: 28, delay: -7 },
  { left: "63%", size: 13, time: 20, delay: -4 },
  { left: "78%", size: 10, time: 26, delay: -2 },
  { left: "92%", size: 12, time: 23, delay: -6 },
];

const FLOWERS = [
  [28, 68, 15], [58, 60, 19], [92, 66, 15], [124, 50, 20], [160, 48, 16], [196, 36, 21], [236, 30, 17], [272, 20, 21],
  [184, 82, 16], [164, 102, 19], [148, 126, 14], [90, 92, 16], [66, 120, 18], [218, 60, 13],
];

const MAPLE = "M0-10 2-5 6-7 5-3 10-2 6 1 7 5 2 4 0.600 4 0.600 10H-0.600V4L-2 4-7 5-6 1-10-2-5-3-6-7-2-5Z";
const MAPLE_COLORS = ["#d8452b", "#e8833a", "#c9332f", "#e5a53a"];

function Branch({ season, className }: { season: Season; className: string }) {
  return (
    <svg viewBox="0 0 300 190" className={className}>
      <path d="M310 22C250 18 214 44 160 46S70 74 26 70M214 38C196 72 168 88 150 122M112 56C96 84 74 98 62 128" fill="none" stroke="var(--branch)" strokeWidth="6" strokeLinecap="round" />
      {season === "winter" && (
        <path d="M308 18C250 14 214 40 160 42S70 70 28 66" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      )}
      {FLOWERS.map(([x, y, r], i) =>
        season === "autumn" ? (
          <path key={i} d={MAPLE} fill={MAPLE_COLORS[i % 4]} transform={`translate(${x} ${y}) rotate(${i * 47}) scale(${r / 9})`} />
        ) : season === "winter" && i % 2 ? null : (
          <Blossom key={i} x={x} y={y} r={r} />
        ),
      )}
    </svg>
  );
}

/** Pháo hoa mùa hè. */
function Firework({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} stroke={color} strokeLinecap="round">
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 22.5})`}>
          <path d="M0-14V-30" strokeWidth="2" />
          <path d={i % 2 ? "M0-37V-38" : "M0-37V-46"} strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}

function Falling({ season, i }: { season: Season; i: number }) {
  if (season === "autumn") return <path d={MAPLE} fill={MAPLE_COLORS[i % 4]} />;
  if (season === "winter") return <circle r="5" fill="var(--snowflake)" />;
  if (season === "summer") return <path d="M0-11C5-5 4 5 0 11-4 5-5-5 0-11Z" fill="#6fae5d" />;
  return <path d="M0 5C-6 2-5.500-4.500-1.600-5.500L0-3.800 1.600-5.500C5.500-4.500 6 2 0 5Z" fill="var(--blossom)" />;
}

/** Phần đổi theo mùa của nền: cành hoa, pháo hoa, thứ rơi xuống. */
function Seasonal() {
  const season = useSeason();
  useEffect(() => {
    document.documentElement.dataset.season = season;
  }, [season]);
  return (
    <div key={season} className="reveal">
      {season === "summer" ? (
        <>
          <Firework color="#e0523c" className="absolute top-16 right-[3%] w-32 opacity-40 sm:w-56 sm:opacity-90" />
          <Firework color="#e9a23b" className="absolute top-[38%] left-[2%] hidden w-44 lg:block" />
          <Firework color="#4a86d0" className="absolute top-[36%] right-[14%] hidden w-32 lg:block" />
        </>
      ) : (
        <>
          <Branch season={season} className="absolute -top-2 -right-20 w-64 opacity-30 sm:right-0 sm:w-[26rem] sm:opacity-100" />
          <Branch season={season} className="absolute bottom-40 -left-28 hidden w-[24rem] -scale-x-100 lg:-left-6 lg:block" />
        </>
      )}
      {FALLING.map((p, i) => (
        <svg
          key={p.left}
          viewBox="-11 -11 22 22"
          className="falling"
          style={{ left: p.left, width: p.size * 1.4, animationDuration: `${p.time}s`, animationDelay: `${p.delay}s` }}
        >
          <Falling season={season} i={i} />
        </svg>
      ))}
    </div>
  );
}

/** Nền cố định: mặt trời, mây, đồi, cổng torii giữa biển và cảnh theo mùa. */
export function Scenery() {
  const mounted = useMounted();
  return (
    <div className="scenery" aria-hidden="true">
      <div className="scenery-sun" />
      <svg viewBox="0 0 600 200" className="absolute top-[22%] left-1/2 w-[52rem] -translate-x-1/2" fill="var(--bg-cloud)">
        <rect x="0" y="40" width="170" height="16" rx="8" />
        <rect x="40" y="56" width="190" height="16" rx="8" />
        <rect x="400" y="8" width="150" height="16" rx="8" />
        <rect x="350" y="24" width="180" height="16" rx="8" />
        <rect x="430" y="130" width="170" height="16" rx="8" />
        <rect x="470" y="146" width="150" height="16" rx="8" />
      </svg>
      <svg viewBox="0 0 1200 260" preserveAspectRatio="none" className="absolute bottom-20 h-56 w-full">
        <path d="M0 150C120 60 210 90 320 150S560 40 700 120 930 60 1040 110 1160 100 1200 90V260H0Z" fill="var(--bg-hill-far)" />
        <path d="M0 200C140 130 260 190 400 190S640 130 800 190 1060 140 1200 170V260H0Z" fill="var(--bg-hill)" />
      </svg>
      <svg viewBox="0 0 220 200" className="scenery-torii" fill="var(--bg-torii)">
        <path d="M4 22C60 38 160 38 216 22L211 46C160 56 60 56 9 46Z" />
        <path d="M22 78H198V94H22ZM102 52H118V80H102Z" />
        <path d="M54 52H72L66 200H46ZM148 52H166L174 200H154Z" />
      </svg>
      <div className="scenery-sea" />
      {mounted && <Seasonal />}
    </div>
  );
}
