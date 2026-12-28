"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { isIos } from "@/lib/ios";
import { LINE_STRIPES } from "@/lib/phases";
import { canTranscribe } from "@/lib/recorder";
import { SEASONS, useMounted, useSeason, type Season } from "@/lib/season";
import { isFemale, speak, useJaVoices, useSpeechFailed } from "@/lib/speech";
import { startSync, useSync } from "@/lib/sync";
import { Icon } from "./Icon";
import { InstallHint } from "./InstallHint";
import { Nav } from "./Nav";
import { TRANSCRIBE_NOTICE } from "./Recorder";
import { RATES, update, useStore } from "@/lib/store";

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-11 w-full items-center justify-between gap-4"
    >
      <span>{label}</span>
      <span className={`flex h-7 w-12 items-center rounded-full p-1 ${on ? "justify-end bg-copy" : "justify-start bg-muted"}`}>
        <span className="size-5 rounded-full bg-card" />
      </span>
    </button>
  );
}

export function Header() {
  const { furigana, meaning, rate, voice, liveText, season } = useStore();
  const { link, devices } = useSync();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const voices = useJaVoices();
  const speechFailed = useSpeechFailed();

  // Ẩn/hiện bằng CSS nên nội dung các trang vẫn là Server Component.
  useEffect(() => {
    const el = document.documentElement;
    el.toggleAttribute("data-no-furigana", !furigana);
    el.toggleAttribute("data-no-meaning", !meaning);
  }, [furigana, meaning]);

  const mounted = useMounted();
  const shownSeason = useSeason();
  useEffect(() => {
    if (mounted) document.documentElement.dataset.season = shownSeason;
  }, [mounted, shownSeason]);

  useEffect(startSync, []);

  return (
    <header className="sticky top-0 z-10 bg-card">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-[max(1rem,env(safe-area-inset-left))] py-1.5">
        <Link href="/" aria-label="Mochi Kaiwa, trang chủ" className="mr-auto shrink-0 flex min-h-11 items-center gap-2.5">
          <img src="/icon-192.png" alt="" width={36} height={36} className="size-9 rounded-xl" />
          <span className="display text-lg whitespace-nowrap sm:max-lg:hidden">Mochi Kaiwa</span>
        </Link>
        <Nav place="top" />
        <button
          type="button"
          aria-expanded={open}
          aria-controls="settings"
          aria-label="Cài đặt"
          onClick={() => setOpen(!open)}
          className={`grid size-11 place-items-center rounded-xl ${open ? "bg-kin text-kon" : "hover:bg-page"}`}
        >
          <Icon name="settings" />
        </button>
      </div>
      <div className="livery" style={{ background: LINE_STRIPES }} />
      {open && (
        <div id="settings" className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line">
          <div className="mx-auto max-w-2xl space-y-1 px-4 py-3">
          <InstallHint />
          <Link href="/sync" onClick={() => setOpen(false)} className="flex min-h-11 items-center justify-between gap-4">
            <span>Đồng bộ thiết bị</span>
            <span className="flex items-center gap-1 text-sm text-muted">
              {link ? (devices.length ? `${devices.length} thiết bị` : "Đang bật") : "Chưa bật"}
              <Icon name="chevron" className="size-4" />
            </span>
          </Link>
          <Toggle label="Hiện furigana" on={furigana} onChange={(v) => update({ furigana: v })} />
          <Toggle label="Hiện nghĩa tiếng Việt" on={meaning} onChange={(v) => update({ meaning: v })} />
          {/* iOS chọn ngay ở chỗ ghi âm */}
          {canTranscribe() && !isIos() && (
            <div>
              <Toggle label="Hiện chữ khi ghi âm" on={liveText} onChange={(v) => update({ liveText: v })} />
              <p className="text-sm text-muted">{TRANSCRIBE_NOTICE}</p>
            </div>
          )}
          {voices && voices.length > 0 && (
            <label className="flex min-h-11 items-center justify-between gap-4">
              <span className="shrink-0">Giọng đọc</span>
              <select
                value={voices.some((v) => v.voiceURI === voice) ? voice! : ""}
                onChange={(e) => {
                  update({ voice: e.target.value || null });
                  speak("こんにちは。よろしくお願いします。");
                }}
                className="min-h-11 min-w-0 rounded-xl border border-line bg-card px-2"
              >
                <option value="">Tự chọn giọng nữ</option>
                {voices.map((v) => {
                  const f = isFemale(v);
                  return (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name.replace(/ \(.*/, "")}
                      {f === null ? "" : f ? " (nữ)" : " (nam)"}
                    </option>
                  );
                })}
              </select>
            </label>
          )}
          <label className="flex min-h-11 items-center justify-between gap-4">
            <span>Cảnh nền</span>
            <select
              value={season ?? ""}
              onChange={(e) => update({ season: (e.target.value || null) as Season | null })}
              className="min-h-11 rounded-xl border border-line bg-card px-2"
            >
              <option value="">Theo mùa hiện tại</option>
              {Object.entries(SEASONS).map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <span>Tốc độ đọc</span>
            <div className="flex gap-1">
              {RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={rate === r}
                  onClick={() => update({ rate: r })}
                  className={`min-h-11 min-w-14 rounded-xl border ${rate === r ? "border-copy bg-copy font-bold text-card" : "border-line"}`}
                >
                  {r.toFixed(r === 0.85 ? 2 : 1)}
                </button>
              ))}
            </div>
          </div>
          </div>
        </div>
      )}
      {(speechFailed || voices?.length === 0) && !dismissed && (
        <div role="status" className="bg-edit-bg text-ink">
          <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2 text-sm">
            <p className="flex-1">
              {speechFailed ? "Máy không đọc được câu này." : "Trình duyệt không thấy giọng đọc tiếng Nhật, nút nghe có thể không hoạt động."}{" "}
              Trên iPhone: tắt chế độ im lặng, tăng âm lượng, tải giọng tiếng Nhật trong Cài đặt &gt; Trợ năng &gt; Nội
              dung được đọc (hoặc Đọc &amp; Nói) &gt; Giọng nói, rồi tải lại trang. Máy khác: cài giọng tiếng Nhật trong
              cài đặt giọng nói.
            </p>
            <button type="button" onClick={() => setDismissed(true)} className="min-h-11 px-2 font-semibold">
              Đóng
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
