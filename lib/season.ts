"use client";

import { useSyncExternalStore } from "react";
import { useStore } from "./store";

export const SEASONS = { spring: "Xuân", summer: "Hè", autumn: "Thu", winter: "Đông" } as const;
export type Season = keyof typeof SEASONS;

const noop = () => () => {};

/** Trang được dựng tĩnh từ trước, nên những gì phụ thuộc ngày giờ chỉ vẽ sau khi mount. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function seasonOf(month: number): Season {
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export function useSeason(): Season {
  const { season } = useStore();
  return season ?? seasonOf(new Date().getMonth());
}
