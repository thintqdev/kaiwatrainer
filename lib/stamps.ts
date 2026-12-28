import { PHASES } from "./phases";

/** Hình trên con dấu của từng ngày, chọn gần với chủ đề bài. Trong một chặng 10 ngày không trùng hình. */
const DAY_MOTIFS = `
paw camera sushi tea koi castle daruma bonsai crane fuji
bubble dango cat lantern umbrella sakura star onigiri fan train
laptop shinkansen bell daruma book torii crane tea bubble fuji
bubble book sushi wave taiyaki sakura umbrella fan moon daruma
shinkansen lantern wave torii kokeshi moon train star bubble castle
tea cat crane shinkansen ramen train bell laptop dango fuji
wave castle sakura tea laptop daruma umbrella koi onigiri bubble
cat book crane lantern shinkansen bonsai kokeshi camera paw star
dango ramen moon book torii train laptop onigiri bell taiyaki
sushi fan koi daruma cat umbrella wave castle bonsai fuji
moon train koi dango lantern bubble cat torii kokeshi fan
book star shinkansen bell ramen paw umbrella wave camera taiyaki
sushi sakura daruma bonsai onigiri tea lantern crane castle laptop
fan moon koi bubble cat star bell onigiri train fuji`
  .trim()
  .split(/\s+/);

export const motifOf = (day: number) => DAY_MOTIFS[day - 1];

export const SHAPES = ["scallop", "circle", "octagon", "flower", "square", "hexagon"] as const;
export type Shape = (typeof SHAPES)[number];

/** Bước nhảy 5 để hai ga cạnh nhau luôn khác khung, các ngày trùng hình cũng khó trùng khung. */
export const shapeOf = (day: number) => SHAPES[(day * 5 + Math.floor(day / 7)) % SHAPES.length];

/** Độ nghiêng cố định của mỗi con dấu, như đóng bằng tay. */
export const tiltOf = (day: number) => ((day * 37) % 15) - 7;

/** Ôn đủ các mốc 1, 3, 7 ngày thì con dấu thành dấu vàng. */
export const isGold = (l?: { reviews: number }) => !!l && l.reviews >= 3;

/** Dấu thưởng cho chuỗi ngày học liền, suy ra từ lịch học nên không cần lưu thêm. */
export const STREAK_STAMPS = [
  { days: 3, motif: "dango" },
  { days: 7, motif: "lantern" },
  { days: 14, motif: "koi" },
  { days: 30, motif: "cat" },
  { days: 60, motif: "castle" },
  { days: 100, motif: "daruma" },
].map((s, i) => ({ ...s, shape: SHAPES[i], color: PHASES[i].color }));

const dayNumber = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};

/** Chuỗi dài nhất từng có, để dấu thưởng đã nhận không mất đi khi nghỉ một hôm. */
export function longestStreak(studied: string[]) {
  const days = [...new Set(studied.map(dayNumber))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((d, i) => {
    run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}
