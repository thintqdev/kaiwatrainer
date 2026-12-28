/** Mỗi giai đoạn là một tuyến tàu: `color` là màu tuyến, `kanji` là ký hiệu. Chữ trắng trên `color` đủ tương phản. */
export const PHASES = [
  { from: 1, to: 10, name: "Bản thân, sở thích, cuộc sống", kanji: "私", color: "#d1352a" },
  { from: 11, to: 20, name: "Giao tiếp hằng ngày", kanji: "話", color: "#1664c4" },
  { from: 21, to: 30, name: "Công việc và IT", kanji: "働", color: "#1f7d3d" },
  { from: 31, to: 40, name: "Ý kiến, cảm xúc, lý do", kanji: "心", color: "#c72f78" },
  { from: 41, to: 50, name: "Kể chuyện, quá khứ, tương lai", kanji: "昔", color: "#7646c9" },
  { from: 51, to: 60, name: "Hội thoại thực tế", kanji: "会", color: "#b85206" },
  { from: 61, to: 100, name: "Đời sống và mở rộng", kanji: "暮", color: "#0a7678" },
  { from: 101, to: 140, name: "Ngữ pháp nâng cao", kanji: "文", color: "#4250b8" },
] as const;

export const TOTAL_DAYS = 140;

/** Vạch gồm màu của tất cả các tuyến. */
export const LINE_STRIPES = `linear-gradient(90deg, ${PHASES.map((p, i) => `${p.color} ${i * 12.5}% ${(i + 1) * 12.5}%`).join(", ")})`;

export function phaseOf(day: number) {
  return PHASES.find((p) => day >= p.from && day <= p.to) ?? PHASES[0];
}
