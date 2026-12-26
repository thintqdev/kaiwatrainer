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

export function speak(text: string, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) return;
  const { rate, voice: chosen } = getState();
  const voices = jaVoices();
  const u = new SpeechSynthesisUtterance(text.replaceAll("＿", ""));
  u.lang = "ja-JP";
  u.rate = rate;
  const voice = voices.find((v) => v.voiceURI === chosen) ?? voices[0];
  if (voice) u.voice = voice;
  current = u;
  u.onend = () => {
    // Bị thay bằng câu khác hoặc bị dừng thì không gọi tiếp.
    if (current !== u) return;
    current = null;
    onEnd?.();
  };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  current = null;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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
    synth.addEventListener("voiceschanged", check);
    // Có máy không bao giờ phát voiceschanged vì không có giọng nào.
    const timer = setTimeout(() => setVoices(jaVoices()), 3000);
    return () => {
      synth.removeEventListener("voiceschanged", check);
      clearTimeout(timer);
    };
  }, []);
  return voices;
}
