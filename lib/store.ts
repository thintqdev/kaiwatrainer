"use client";

import { useSyncExternalStore } from "react";
import { TOTAL_DAYS } from "./phases";
import type { Season } from "./season";

export const RATES = [0.7, 0.85, 1] as const;
export type Rate = (typeof RATES)[number];

/** Số ngày sau khi đánh dấu đã thuộc thì cần ôn lại. */
export const REVIEW_AFTER = [1, 3, 7] as const;

type Learned = {
  at: number; // thời điểm đánh dấu đã thuộc (ms)
  reviews: number; // số mốc ôn đã hoàn thành, 0..3
};

export type State = {
  learned: Record<number, Learned>;
  currentDay: number;
  furigana: boolean;
  meaning: boolean;
  rate: Rate;
  voice: string | null; // voiceURI, null là tự chọn giọng nữ
  season: Season | null; // null là theo tháng hiện tại
  studied: string[]; // các ngày có luyện, dạng 2026-12-26
  liveText: boolean; // vừa ghi âm vừa chuyển giọng nói thành chữ
  iosText: boolean; // trên iOS: true là chỉ ra chữ, false là chỉ ghi âm
};

const KEY = "kaiwa:v1";
const DEFAULT: State = { learned: {}, currentDay: 3, furigana: true, meaning: true, rate: 0.85, voice: null, liveText: true, iosText: false, season: null, studied: [] };

const isDay = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 1 && (n as number) <= TOTAL_DAYS;

/** Đọc phòng thủ: dữ liệu hỏng thì rơi về mặc định, không làm sập trang. */
function parse(raw: string | null): State {
  if (!raw) return DEFAULT;
  try {
    const v = JSON.parse(raw);
    const learned: State["learned"] = {};
    for (const [k, e] of Object.entries<Partial<Learned> | null>(v.learned ?? {})) {
      const day = Number(k);
      if (!isDay(day) || typeof e?.at !== "number") continue;
      learned[day] = { at: e.at, reviews: typeof e.reviews === "number" ? e.reviews : 0 };
    }
    return {
      learned,
      currentDay: isDay(v.currentDay) ? v.currentDay : DEFAULT.currentDay,
      furigana: v.furigana !== false,
      meaning: v.meaning !== false,
      rate: RATES.includes(v.rate) ? v.rate : DEFAULT.rate,
      voice: typeof v.voice === "string" ? v.voice : null,
      liveText: v.liveText !== false,
      iosText: v.iosText === true,
      season: ["spring", "summer", "autumn", "winter"].includes(v.season) ? v.season : null,
      // Bản cũ chưa có lịch học thì lấy từ những ngày đã đánh dấu thuộc
      studied: Array.isArray(v.studied)
        ? v.studied.filter((d: unknown) => typeof d === "string")
        : [...new Set(Object.values(learned).map((l) => dateKey(new Date(l.at))))],
    };
  } catch {
    return DEFAULT;
  }
}

let state: State | null = null;
const listeners = new Set<() => void>();

export function getState(): State {
  if (!state) {
    try {
      state = parse(localStorage.getItem(KEY));
    } catch {
      state = DEFAULT; // trình duyệt chặn localStorage
    }
  }
  return state;
}

export function update(patch: Partial<State>) {
  state = { ...getState(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Không lưu được thì vẫn dùng trong phiên này.
  }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  state = parse(e.newValue);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** Ngày theo giờ địa phương. */
export function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Đóng dấu hôm nay vào lịch học. */
export function logStudy() {
  const today = dateKey(new Date());
  const { studied } = getState();
  if (!studied.includes(today)) update({ studied: [...studied, today] });
}

/** Khi hydrate trả về mặc định giống HTML tĩnh, sau đó mới đọc localStorage. */
export function useStore(): State {
  return useSyncExternalStore(subscribe, getState, () => DEFAULT);
}

/** Số ngày theo lịch địa phương, để "sau 1 ngày" nghĩa là sáng hôm sau. */
function calendarDay(ms: number) {
  const d = new Date(ms);
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

function milestonesPassed(l: Learned) {
  const age = calendarDay(Date.now()) - calendarDay(l.at);
  return REVIEW_AFTER.filter((n) => age >= n).length;
}

export function isDue(s: State, day: number) {
  const l = s.learned[day];
  return !!l && milestonesPassed(l) > l.reviews;
}

export function dueDays(s: State) {
  return Object.keys(s.learned)
    .map(Number)
    .filter((d) => isDue(s, d))
    .sort((a, b) => a - b);
}

export function markLearned(day: number) {
  const s = getState();
  const learned = { ...s.learned, [day]: { at: Date.now(), reviews: 0 } };
  let currentDay = s.currentDay;
  if (day === currentDay) {
    let next = day + 1;
    while (next <= TOTAL_DAYS && learned[next]) next++;
    if (next <= TOTAL_DAYS) currentDay = next;
  }
  update({ learned, currentDay });
  logStudy();
}

export function unmarkLearned(day: number) {
  const learned = { ...getState().learned };
  delete learned[day];
  update({ learned });
}

/** Ôn trễ thì các mốc đã qua được tính gộp, không phải ôn nhiều lần trong một ngày. */
export function markReviewed(day: number) {
  const s = getState();
  const l = s.learned[day];
  if (!l) return;
  update({ learned: { ...s.learned, [day]: { ...l, reviews: milestonesPassed(l) } } });
  logStudy();
}
