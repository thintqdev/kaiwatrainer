"use client";

import { type SkinId, wornSkin } from "@/lib/skins";
import { useStore } from "@/lib/store";
import { Blossom } from "./Decor";

const CREAM = "#fff4e3";
const DARK = "#3b2a30";
const GOLD = "#f2c14e";

type Look = { fur: string; scarf?: string; knot?: string; coat?: string };

const LOOKS: Record<SkinId, Look> = {
  scarf: { fur: "#e8954a", scarf: "#c4202f", knot: "#a11d2b" },
  hachimaki: { fur: "#e8954a", scarf: "#2450b0", knot: "#1b3d88" },
  headphones: { fur: "#e8954a", scarf: "#2f86c9", knot: "#1f5fa8" },
  engineer: { fur: "#e8954a" },
  sakura: { fur: "#f0d3ae", scarf: "#e0708f", knot: "#bd3f69" },
  samurai: { fur: "#4d4450", scarf: "#7650a8", knot: "#5a3a86" },
  happi: { fur: "#e8954a", coat: "#2f4fa0" },
  kasa: { fur: "#d98a45", scarf: "#1c8c83", knot: "#14736c" },
  graduate: { fur: "#e8954a", scarf: GOLD, knot: "#d39a26" },
};

function Headband() {
  return (
    <g>
      <path d="M95 30 110 23M95 31 111 37" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M27 26Q60 13 93 26L97 34Q60 20 23 34Z" fill="#fff" stroke="#d9cfd6" strokeWidth="1" />
      <circle cx="60" cy="23.3" r="3.4" fill="#c4202f" />
    </g>
  );
}

/** Đồ đội trên đầu, vẽ sau mặt. */
function HeadGear({ skin }: { skin: SkinId }) {
  switch (skin) {
    case "hachimaki":
    case "happi":
      return <Headband />;
    case "headphones":
      return (
        <g>
          <path d="M19 50C13 2 107 2 101 50" fill="none" stroke="#1f5fa8" strokeWidth="6" />
          <path d="M18 62q4 14 24 12" fill="none" stroke="#1f5fa8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="43" cy="74" r="3.5" fill={DARK} />
          <rect x="11" y="42" width="13" height="24" rx="6" fill="#2f86c9" />
          <rect x="96" y="42" width="13" height="24" rx="6" fill="#2f86c9" />
        </g>
      );
    case "engineer":
      return (
        <g fill="#ffffff40" stroke={DARK} strokeWidth="3">
          <circle cx="43" cy="48" r="11" />
          <circle cx="77" cy="48" r="11" />
          <path d="M54 47q6-4 12 0M32 46l-11-2M88 46l11-2" fill="none" />
        </g>
      );
    case "sakura":
      return (
        <g>
          <Blossom x={88} y={22} r={13} fill="#e0708f" />
          <Blossom x={73} y={17} r={8} fill="#f4a3bb" />
        </g>
      );
    case "samurai":
      return (
        <g>
          <path d="M20 36C20 2 100 2 100 36Q60 20 20 36Z" fill="#5a3a86" />
          <path d="M60 9v16M41 13q-4 7-5 14M79 13q4 7 5 14" stroke="#7650a8" strokeWidth="3" fill="none" />
          <path d="M20 36q-9 6-11 17l12-3ZM100 36q9 6 11 17l-12-3Z" fill="#7650a8" />
          <path d="M20 36Q60 20 100 36" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
          <path d="M60 25C46 19 38 6 38-8c6 11 14 17 22 18 8-1 16-7 22-18 0 14-8 27-22 33Z" fill={GOLD} />
        </g>
      );
    case "kasa":
      return (
        <g>
          <path d="M60-10 112 23Q60 38 8 23Z" fill="#e3bd72" />
          <path d="M60-10 34 28M60-10v40M60-10 86 28M34 7q26 9 52 0" stroke="#b98d43" strokeWidth="1.8" fill="none" />
          <path d="M8 23Q60 38 112 23" stroke="#b98d43" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case "graduate":
      return (
        <g>
          <path d="M34 14v14q26 9 52 0V14Z" fill="#34386e" />
          <path d="M60-8 108 9 60 26 12 9Z" fill="#4a4f8f" />
          <path d="M60 9 99 13v17" stroke={GOLD} strokeWidth="2.5" fill="none" />
          <path d="M96 29h6l2 11H94Z" fill={GOLD} />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Mochi, bé shiba đồng hành. `hi`: vẫy tay, `cheer`: giơ hai tay ăn mừng.
 * Không truyền `skin` thì mặc bộ người học đang chọn. Chỉ để trang trí.
 */
export function Mascot({ mood = "hi", skin, className = "" }: { mood?: "hi" | "cheer"; skin?: SkinId; className?: string }) {
  const store = useStore();
  const id = skin ?? wornSkin(store);
  const { fur, scarf, knot, coat } = LOOKS[id];
  const cheer = mood === "cheer";
  return (
    <svg viewBox="0 0 120 124" className={`mascot shrink-0 ${className}`} data-mood={mood} aria-hidden="true">
      {/* Đuôi cuộn, lật sang trái để không chồng tay vẫy */}
      <g transform="matrix(-1 0 0 1 120 0)">
        <g className="mascot-tail">
          <path d="M84 100c18 2 26-12 20-22-5-8-17-5-16 4" fill="none" stroke={fur} strokeWidth="12" strokeLinecap="round" />
          <path d="M100 76c-5-3-11 0-11 6" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>
      {/* Thân */}
      <path d="M34 120c-4-28 6-48 26-48s30 20 26 48Z" fill={coat ?? fur} />
      <path d="M45 120c-3-20 3-34 15-34s18 14 15 34Z" fill={CREAM} />
      {coat && (
        <path d="M49 80q-5 18-5 38M71 80q5 18 5 38" fill="none" stroke="#fff" strokeWidth="5" />
      )}
      {coat && <path d="M34 104h52v6H34Z" fill="#c4202f" />}
      <ellipse cx="44" cy="118" rx="11" ry="6" fill={CREAM} />
      <ellipse cx="76" cy="118" rx="11" ry="6" fill={CREAM} />
      {/* Tai */}
      <path d="M25 40 24 10q0-5 5-2l22 16ZM95 40l1-30q0-5-5-2L69 24Z" fill={fur} stroke={fur} strokeWidth="3" strokeLinejoin="round" />
      <path d="M31 31V17l12 9ZM89 31V17l-12 9Z" fill="#f9c9b0" />
      {/* Đầu */}
      <path d="M60 17c26 0 41 15 41 34 0 20-17 31-41 31S19 71 19 51c0-19 15-34 41-34Z" fill={fur} />
      <path d="M60 46c5 0 6 7 13 7 9 0 15-3 22 4-3 15-17 23-35 23S28 72 25 57c7-7 13-4 22-4 7 0 8-7 13-7Z" fill={CREAM} />
      <ellipse cx="46" cy="36" rx="4.5" ry="3" fill={CREAM} />
      <ellipse cx="74" cy="36" rx="4.5" ry="3" fill={CREAM} />
      {/* Mắt, có viền sáng để vẫn rõ trên lông đen */}
      {cheer ? (
        <path d="M37 50q6-8 12 0M71 50q6-8 12 0" fill="none" stroke={id === "samurai" ? CREAM : DARK} strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <g className="mascot-eyes">
          {id === "samurai" && <path d="M36.5 48a6.5 7.5 0 1 0 13 0 6.5 7.5 0 1 0-13 0M70.5 48a6.5 7.5 0 1 0 13 0 6.5 7.5 0 1 0-13 0" fill={CREAM} />}
          <ellipse cx="43" cy="48" rx="4.5" ry="5.5" fill={DARK} />
          <ellipse cx="77" cy="48" rx="4.5" ry="5.5" fill={DARK} />
          <circle cx="44.5" cy="46" r="1.6" fill="#fff" />
          <circle cx="78.5" cy="46" r="1.6" fill="#fff" />
        </g>
      )}
      <ellipse cx="34" cy="61" rx="6" ry="3.5" fill="#f7a08c" opacity="0.75" />
      <ellipse cx="86" cy="61" rx="6" ry="3.5" fill="#f7a08c" opacity="0.75" />
      {/* Mũi, miệng */}
      <path d="M53 63q7 12 14 0Z" fill="#c4202f" stroke={DARK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M49 61q6 5 11 0 5 5 11 0" fill={CREAM} stroke={DARK} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="60" cy="56.5" rx="5" ry="3.5" fill={DARK} />
      {/* Cổ */}
      {scarf && (
        <g>
          <path d="M35 77q25 13 50 0l1 8q-26 13-52 0Z" fill={scarf} />
          <path d="M56 88 48 103l13-4 9 6-4-17Z" fill={knot} />
          <circle cx="60" cy="88" r="5" fill={scarf} />
        </g>
      )}
      {id === "engineer" && (
        <g>
          <path d="M36 78q24 12 48 0l-10 13-14-6-14 6Z" fill="#fff" stroke="#d9cfd6" strokeWidth="1" />
          <path d="M55 85h10l-2 6 4 16-7 7-7-7 4-16Z" fill="#4a752b" />
        </g>
      )}
      <HeadGear skin={id} />
      {/* Tay, vẽ sau cùng để không bị đầu che */}
      <g strokeWidth="12" strokeLinecap="round" fill="none">
        <path d={cheer ? "M36 92 13 74" : "M39 94 38 106"} stroke={coat ?? fur} />
        {cheer && <path d="M13 74h0" stroke={CREAM} strokeWidth="9" />}
        <g className="mascot-paw">
          <path d={cheer ? "M84 92 107 74" : "M82 94 107 78"} stroke={coat ?? fur} />
          <path d={cheer ? "M107 74h0" : "M107 78h0"} stroke={CREAM} strokeWidth="9" />
        </g>
      </g>
    </svg>
  );
}
