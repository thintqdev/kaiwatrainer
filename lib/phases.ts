/** `kanji` và `color` chỉ để trang trí, mỗi giai đoạn một màu truyền thống Nhật. */
export const PHASES = [
  { from: 1, to: 10, name: "Bản thân, sở thích, cuộc sống", kanji: "私", color: "#c23f2a" },
  { from: 11, to: 20, name: "Giao tiếp hằng ngày", kanji: "話", color: "#1f5fa8" },
  { from: 21, to: 30, name: "Công việc và IT", kanji: "働", color: "#4a752b" },
  { from: 31, to: 40, name: "Ý kiến, cảm xúc, lý do", kanji: "心", color: "#bd3f69" },
  { from: 41, to: 50, name: "Kể chuyện, quá khứ, tương lai", kanji: "昔", color: "#7650a8" },
  { from: 51, to: 60, name: "Hội thoại thực tế", kanji: "会", color: "#b15410" },
  { from: 61, to: 100, name: "Đời sống và mở rộng", kanji: "暮", color: "#14736c" },
  { from: 101, to: 140, name: "Ngữ pháp nâng cao", kanji: "文", color: "#4a4f8f" },
] as const;

export const TOTAL_DAYS = 140;

export function phaseOf(day: number) {
  return PHASES.find((p) => day >= p.from && day <= p.to) ?? PHASES[0];
}
