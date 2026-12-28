"use client";

import { useMounted, useSeason, type Season } from "@/lib/season";

const FLAKES = [
  { left: "8%", size: 12, time: 11, delay: -1 },
  { left: "26%", size: 9, time: 14, delay: -8 },
  { left: "45%", size: 12, time: 12, delay: -5 },
  { left: "62%", size: 9, time: 15, delay: -11 },
  { left: "80%", size: 11, time: 13, delay: -3 },
  { left: "97%", size: 10, time: 12, delay: -9 },
];

function Flake({ season }: { season: Season }) {
  if (season === "winter") return <circle r="5" fill="#fff" />;
  if (season === "autumn") return <path d="M0-10 2-5 6-7 5-3 10-2 6 1 7 5 2 4 .6 10H-.6L-2 4-7 5-6 1-10-2-5-3-6-7-2-5Z" fill="var(--tree)" />;
  return <path d="M0 5C-6 2-5.5-4.5-1.6-5.5L0-3.8 1.6-5.5C5.5-4.5 6 2 0 5Z" fill="var(--blossom)" />;
}

/** Cây tròn cho xuân, hè, thu; cây thông phủ tuyết cho mùa đông. */
function Tree({ x, y, k, season }: { x: number; y: number; k: number; season: Season }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-2 0H2V-14H-2Z" fill="var(--trunk)" />
      {season === "winter" ? (
        <>
          <path d="M0-44 14-8H-14Z" fill="var(--tree)" />
          <path d="M0-44 6-29 2-32-2-28-6-29Z" fill="var(--snow)" />
        </>
      ) : (
        <g fill="var(--tree)">
          <circle cy="-26" r="13" />
          <circle cx="-9" cy="-18" r="9" />
          <circle cx="9" cy="-18" r="9" />
        </g>
      )}
    </g>
  );
}

/** Một lớp cảnh rộng 800, vẽ hai lần rồi trôi sang trái đúng một nửa. */
function Layer({ time, children }: { time: number; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 1600 180" className="drift absolute bottom-0 left-0 h-full w-auto max-w-none" style={{ animationDuration: `${time}s` }}>
      <g>{children}</g>
      <g transform="translate(800 0)">{children}</g>
    </svg>
  );
}

/** Cảnh ngoài cửa sổ tàu: núi Phú Sĩ đứng yên, đồi và cây trôi qua, đổi theo mùa. */
export function TrainWindow() {
  const mounted = useMounted();
  const current = useSeason();
  // HTML tĩnh chưa biết mùa của người xem
  const season = mounted ? current : "spring";
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "var(--sky)" }} aria-hidden="true">
      <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        <circle cx="338" cy="44" r="22" fill="var(--sun)" />
        <g fill="var(--cloud)">
          <path d="M150 40h56a9 9 0 0 0 0-18h-8a15 15 0 0 0-28-3 11 11 0 0 0-20 3 9 9 0 0 0 0 18Z" />
          <path d="M20 66h38a7 7 0 0 0 0-14h-5a11 11 0 0 0-20-2 8 8 0 0 0-13 2 7 7 0 0 0 0 14Z" />
        </g>
        <path d="M110 180C190 150 222 104 240 72H276C294 104 326 150 406 180Z" fill="var(--fuji)" />
        <path d="M240 72H276C281 82 287 91 293 100L281 96 273 106 263 95 253 107 245 96 223 100C229 91 235 82 240 72Z" fill="var(--snow)" />
      </svg>
      <Layer time={90}>
        <path d="M0 140C70 112 130 116 200 136S330 112 400 128 540 104 620 130 740 122 800 140V180H0Z" fill="var(--hill-far)" />
      </Layer>
      <Layer time={45}>
        <path d="M0 158C90 140 170 146 260 156S430 142 520 154 700 142 800 158V180H0Z" fill="var(--hill)" />
        <Tree x={60} y={158} k={1.1} season={season} />
        <Tree x={104} y={156} k={0.8} season={season} />
        <Tree x={300} y={160} k={1.2} season={season} />
        <Tree x={470} y={158} k={0.9} season={season} />
        <Tree x={510} y={160} k={1.25} season={season} />
        <Tree x={700} y={156} k={1} season={season} />
      </Layer>
      {mounted &&
        season !== "summer" &&
        FLAKES.map((f) => (
          <svg
            key={f.left}
            viewBox="-11 -11 22 22"
            className="flake absolute top-0"
            style={{ left: f.left, width: f.size * 1.5, animationDuration: `${f.time}s`, animationDelay: `${f.delay}s` }}
          >
            <Flake season={season} />
          </svg>
        ))}
    </div>
  );
}
