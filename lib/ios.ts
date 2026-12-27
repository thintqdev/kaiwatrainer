"use client";

import { useSyncExternalStore } from "react";

/** iPhone, iPad với mọi trình duyệt. iPad mới tự nhận là máy Mac nên phải xem thêm cảm ứng. */
export function isIos() {
  if (typeof window === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

const never = () => () => {};

/** Lúc hydrate trả về false giống HTML tĩnh. */
export const useIsIos = () => useSyncExternalStore(never, isIos, () => false);
