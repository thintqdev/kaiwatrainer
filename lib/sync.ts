"use client";

import { useSyncExternalStore } from "react";
import { getProgress, mergeProgress, subscribe as subscribeStore } from "./store";

/** Thiết bị này đang ở nhóm nào. Mã vừa là địa chỉ nhóm vừa là khoá giải mã. */
type Link = { code: string; device: string; name: string };
export type Device = { id: string; name: string; at: number; me: boolean };
type Status = {
  link: Link | null;
  devices: Device[];
  now: number; // giờ server lúc nhận danh sách
  busy: boolean;
  error: string | null;
};

const KEY = "kaiwa:sync";
const EMPTY: Status = { link: null, devices: [], now: 0, busy: false, error: null };
const POLL = 60_000;

const ERRORS: Record<string, string> = {
  missing: "Không tìm thấy mã này. Kiểm tra lại mã trên thiết bị kia.",
  removed: "Thiết bị này đã được ngắt khỏi nhóm. Tiến độ trên máy vẫn còn nguyên.",
  full: "Nhóm đã đủ 10 thiết bị. Hãy ngắt bớt một thiết bị không dùng.",
  unconfigured: "Server chưa được nối với nơi lưu dữ liệu đồng bộ.",
  offline: "Không kết nối được. Tiến độ vẫn lưu trên máy và sẽ tự đồng bộ lại.",
};

// ---------- Mã đồng bộ ----------

// Bỏ I, L, O, U cho khỏi nhầm khi đọc hoặc gõ
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_LENGTH = 16; // 80 bit

function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)), (b) => ALPHABET[b % 32]).join("");
}

export const formatCode = (code: string) => code.match(/.{4}/g)!.join("-");

/** Mã nằm sau dấu # nên không bị gửi lên server khi mở link. */
export const linkUrl = (code: string) => `${location.origin}/sync/#${formatCode(code)}`;

/** Nhận cả mã gõ tay lẫn link trong QR. */
export function parseCode(text: string): string | null {
  const raw = text.includes("#") ? text.slice(text.lastIndexOf("#") + 1) : text;
  const code = raw.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return code.length === CODE_LENGTH && [...code].every((c) => ALPHABET.includes(c)) ? code : null;
}

// ---------- Mã hoá ----------

/** Trình duyệt chỉ mở Web Crypto và camera trên HTTPS hoặc localhost. */
export const canSync = () => window.isSecureContext && !!crypto.subtle;

async function derive(code: string) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(code), "HKDF", false, ["deriveBits", "deriveKey"]);
  const hkdf = (info: string) => ({ name: "HKDF", hash: "SHA-256", salt: enc.encode("kaiwa-sync"), info: enc.encode(info) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(hkdf("group"), base, 256));
  const key = await crypto.subtle.deriveKey(hkdf("data"), base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return { group: Array.from(id, (b) => b.toString(16).padStart(2, "0")).join(""), key };
}

async function encrypt(key: CryptoKey, text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
  let bin = "";
  for (const b of [...iv, ...sealed]) bin += String.fromCharCode(b);
  return btoa(bin);
}

async function decrypt(key: CryptoKey, data: string) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return new TextDecoder().decode(plain);
}

// ---------- Trạng thái ----------

let status = EMPTY;
const listeners = new Set<() => void>();

function set(patch: Partial<Status>) {
  status = { ...status, ...patch };
  listeners.forEach((l) => l());
}

function readLink(): Link | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && parseCode(v.code) && typeof v.device === "string" && typeof v.name === "string" ? v : null;
  } catch {
    return null;
  }
}

function saveLink(link: Link | null) {
  if (link) localStorage.setItem(KEY, JSON.stringify(link));
  else localStorage.removeItem(KEY);
  set(link ? { link } : { link, devices: [] });
}

export function useSync() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => status,
    () => EMPTY,
  );
}

function guessName() {
  const ua = navigator.userAgent;
  // iPadOS tự nhận là Mac nhưng có màn hình cảm ứng
  const machine = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iPad"
    : /Android/.test(ua) ? "Android"
    : /Macintosh/.test(ua) ? "Mac"
    : /Windows/.test(ua) ? "Windows"
    : "Máy tính";
  const browser = /Edg/.test(ua) ? "Edge" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : "Safari";
  return window.matchMedia("(display-mode: standalone)").matches ? `${machine} (app)` : `${machine} (${browser})`;
}

// ---------- Trao đổi với server ----------

type Op = "create" | "join" | "sync" | "leave" | "remove";
type Entry = { id: string | null; at: number; data: string };

let sent = ""; // tiến độ đã gửi lần gần nhất, để không gửi lại khi chỉ đổi cài đặt

async function exchange(op: Op, link: Link, target?: string) {
  const { group, key } = await derive(link.code);
  const progress = JSON.stringify(getProgress());
  const data = await encrypt(key, JSON.stringify({ name: link.name, progress }));
  let res: Response;
  try {
    res = await fetch("/api/sync/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, group, device: link.device, data, target }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error("offline");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "offline");
  if (op === "leave") return;

  const devices: Device[] = [];
  for (const e of body.entries as Entry[]) {
    try {
      const v = JSON.parse(await decrypt(key, e.data));
      if (e.id !== link.device) mergeProgress(v.progress);
      if (e.id) devices.push({ id: e.id, name: String(v.name), at: e.at, me: e.id === link.device });
    } catch {
      // Ô hỏng thì bỏ qua, các máy khác vẫn đồng bộ được.
    }
  }
  sent = progress;
  devices.sort((a, b) => Number(b.me) - Number(a.me) || b.at - a.at);
  set({ devices, now: body.now });
}

/** Xếp hàng để hai lượt không chạy chồng nhau. Trả về true nếu thành công. */
let queue: Promise<unknown> = Promise.resolve();
function run(task: () => Promise<void>): Promise<boolean> {
  const job = queue.then(async () => {
    set({ busy: true });
    try {
      await task();
      set({ busy: false, error: null });
      return true;
    } catch (e) {
      const reason = e instanceof Error ? e.message : "";
      if (reason === "removed") saveLink(null);
      set({ busy: false, error: ERRORS[reason] ?? "Đồng bộ chưa được, hãy thử lại sau." });
      return false;
    }
  });
  queue = job;
  return job;
}

export function syncNow() {
  return run(async () => {
    const link = readLink(); // đọc lại vì tab khác có thể vừa đổi
    if (link) await exchange("sync", link);
  });
}

function connect(op: "create" | "join", code: string) {
  return run(async () => {
    const old = readLink();
    if (old?.code === code) return exchange("sync", old);
    const link: Link = { code, device: crypto.randomUUID(), name: old?.name ?? guessName() };
    await exchange(op, link);
    saveLink(link);
    // Đã vào nhóm mới rồi mới rời nhóm cũ, lỗi giữa chừng cũng không mất gì.
    if (old) await exchange("leave", old).catch(() => {});
  });
}

export const createGroup = () => connect("create", newCode());
export const joinGroup = (code: string) => connect("join", code);

export function leaveGroup() {
  return run(async () => {
    const link = readLink();
    if (link) {
      await exchange("sync", link); // nhận nốt tiến độ của các máy khác
      await exchange("leave", link);
    }
    saveLink(null);
  });
}

export function removeDevice(id: string) {
  return run(async () => {
    const link = readLink();
    if (!link) return;
    await exchange("sync", link);
    await exchange("remove", link, id);
  });
}

export function renameThis(name: string) {
  return run(async () => {
    const link = readLink();
    if (!link) return;
    const next = { ...link, name };
    await exchange("sync", next);
    saveLink(next);
  });
}

/** Chạy nền ở mọi trang: khi mở, khi quay lại tab, khi có mạng, khi tiến độ đổi và mỗi phút. */
export function startSync() {
  if (!canSync()) return;
  set({ link: readLink() });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const refresh = () => {
    if (document.visibilityState === "visible" && readLink()) syncNow();
  };
  const onChange = () => {
    if (!status.link || JSON.stringify(getProgress()) === sent) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 1500);
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) set({ link: readLink(), devices: [] });
  };
  refresh();
  const poll = setInterval(refresh, POLL);
  const unsubscribe = subscribeStore(onChange);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("online", refresh);
  window.addEventListener("storage", onStorage);
  return () => {
    clearTimeout(timer);
    clearInterval(poll);
    unsubscribe();
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("online", refresh);
    window.removeEventListener("storage", onStorage);
  };
}
