"use client";

import { useEffect, useState } from "react";
import { getState } from "./store";

// Trình duyệt không cho biết giới tính của giọng nên phải nhận theo tên, xếp từ dễ nghe nhất.
const FEMALE = [/nanami|mayu|shiori|aoi/i, /kyoko/i, /o-?ren/i, /google/i, /haruka|ayumi|sayaka|mizuki/i, /ja-jp-x-(htm|jab)/i, /sandy|shelley|flo\b|grandma/i];
const MALE = /otoya|hattori|ichiro|keita|daichi|naoki|takumi|eddy|reed|rocko|grandpa|ja-jp-x-(jac|jad)/i;

export function isFemale(v: SpeechSynthesisVoice): boolean | null {
  if (MALE.test(v.name)) return false;
  return FEMALE.some((re) => re.test(v.name)) ? true : null;
}

function rank(v: SpeechSynthesisVoice) {
  const i = FEMALE.findIndex((re) => re.test(v.name));
  const base = i >= 0 ? i : MALE.test(v.name) ? 20 : 10;
  return base - (/premium|enhanced|natural/i.test(v.name + v.voiceURI) ? 0.5 : 0);
}

/** Các giọng tiếng Nhật, giọng nữ dễ nghe đứng đầu. */
function jaVoices() {
  return window.speechSynthesis
    .getVoices()
    .filter((v) => /^ja([-_]|$)/i.test(v.lang))
    .sort((a, b) => rank(a) - rank(b));
}

// Giữ tham chiếu để Chrome không thu hồi utterance khi đang đọc.
let current: SpeechSynthesisUtterance | null = null;
let watchdog: ReturnType<typeof setTimeout> | undefined;

const PROBLEM = "kaiwa:speech";
const report = (failed: boolean) => window.dispatchEvent(new CustomEvent(PROBLEM, { detail: failed }));

export function speak(text: string, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) return report(true);
  utter(text, onEnd, false);
}

function utter(text: string, onEnd: (() => void) | undefined, retry: boolean) {
  const synth = window.speechSynthesis;
  const { rate, voice: chosen } = getState();
  const voices = jaVoices();
  const u = new SpeechSynthesisUtterance(text.replaceAll("＿", ""));
  u.lang = "ja-JP";
  u.rate = rate;
  // Lần thử lại để máy tự chọn giọng, phòng khi giọng trong danh sách không dùng được.
  const voice = retry ? undefined : (voices.find((v) => v.voiceURI === chosen) ?? voices[0]);
  if (voice) u.voice = voice;
  const fail = () => {
    if (current !== u) return;
    clearTimeout(watchdog);
    if (!retry) return utter(text, onEnd, true);
    current = null;
    synth.cancel();
    report(true);
  };
  u.onstart = () => {
    if (current !== u) return;
    clearTimeout(watchdog);
    report(false);
  };
  u.onend = () => {
    // Bị thay bằng câu khác hoặc bị dừng thì không gọi tiếp.
    if (current !== u) return;
    clearTimeout(watchdog);
    current = null;
    onEnd?.();
  };
  u.onerror = fail;
  clearTimeout(watchdog);
  current = u;
  // Safari trên iOS có thể kẹt khi cancel() lúc không có gì đang đọc, nên chỉ gọi khi cần.
  if (synth.speaking || synth.pending) synth.cancel();
  synth.speak(u);
  synth.resume();
  // Safari có lúc không báo lỗi mà cũng không đọc. Đang đọc nhưng thiếu onstart thì bỏ qua.
  watchdog = setTimeout(() => {
    if (!synth.speaking || synth.pending) fail();
  }, 3000);
}

export function stopSpeaking() {
  current = null;
  clearTimeout(watchdog);
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** `true` khi lần nghe gần nhất máy không đọc được. */
export function useSpeechFailed() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setFailed((e as CustomEvent<boolean>).detail);
    window.addEventListener(PROBLEM, on);
    return () => window.removeEventListener(PROBLEM, on);
  }, []);
  return failed;
}

/** `null` khi danh sách giọng còn đang tải, mảng rỗng khi máy không có giọng Nhật. */
export function useJaVoices(): SpeechSynthesisVoice[] | null {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setVoices([]);
      return;
    }
    const synth = window.speechSynthesis;
    const check = () => {
      if (synth.getVoices().length > 0) setVoices(jaVoices());
    };
    check();
    // Safari cũ không có addEventListener trên speechSynthesis.
    synth.addEventListener?.("voiceschanged", check);
    // Có máy không bao giờ phát voiceschanged vì không có giọng nào.
    const timer = setTimeout(() => setVoices(jaVoices()), 3000);
    return () => {
      synth.removeEventListener?.("voiceschanged", check);
      clearTimeout(timer);
    };
  }, []);
  return voices;
}
