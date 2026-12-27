import { PHASES, phaseOf, TOTAL_DAYS } from "./phases";

type Learned = Record<number, unknown>;
type Phase = (typeof PHASES)[number];

/** Phải thuộc 2/3 số ngày của chặng trước thì chặng sau mới mở. */
export function neededIn(p: Phase) {
  return Math.ceil(((p.to - p.from + 1) * 2) / 3);
}

export function learnedIn(p: Phase, learned: Learned) {
  let n = 0;
  for (let d = p.from; d <= p.to; d++) if (learned[d]) n++;
  return n;
}

export function isPhaseOpen(p: Phase, learned: Learned) {
  return PHASES.slice(0, PHASES.indexOf(p)).every((x) => learnedIn(x, learned) >= neededIn(x));
}

/** Chặng đang chặn `p`, để nói cho người học biết còn thiếu gì. */
export const blockerOf = (p: Phase, learned: Learned) =>
  PHASES.slice(0, PHASES.indexOf(p)).find((x) => learnedIn(x, learned) < neededIn(x));

/** Ngày đã thuộc luôn mở để ôn. Ngày mới thì phải thuộc ngày liền trước trong cùng chặng. */
export function isDayOpen(day: number, learned: Learned) {
  if (learned[day]) return true;
  const p = phaseOf(day);
  return isPhaseOpen(p, learned) && (day === p.from || !!learned[day - 1]);
}

/** Ngày đang học thật sự: ngày đã chọn, nếu đang khoá thì là ngày mở đầu tiên chưa thuộc. */
export function activeDay(s: { currentDay: number; learned: Learned }) {
  if (isDayOpen(s.currentDay, s.learned)) return s.currentDay;
  for (let d = 1; d <= TOTAL_DAYS; d++) if (!s.learned[d] && isDayOpen(d, s.learned)) return d;
  return 1;
}
