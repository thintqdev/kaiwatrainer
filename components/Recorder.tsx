"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import type { Comparison } from "@/lib/compare";
import { useIsIos } from "@/lib/ios";
import { canTranscribe, useRecorder, type Transcript } from "@/lib/recorder";
import { speak, stopSpeaking } from "@/lib/speech";
import { update, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Ruby } from "./Ruby";

export const TRANSCRIBE_NOTICE =
  "Để ra chữ, trình duyệt có thể gửi giọng nói của bạn tới dịch vụ nhận dạng của hãng (Google, Apple).";

export type RecorderHandle = { toggle: () => void };

/** Câu mẫu tô màu theo phần đã nói đúng. Đang nói thì phần chưa tới để màu thường, dừng rồi mới báo đỏ. */
function Target({ r, live }: { r: Comparison; live: boolean }) {
  return (
    <p lang="ja" className="ja">
      {r.parts.map((p, i) => (
        <span
          key={i}
          className={
            p.ok
              ? "text-paste"
              : p.ok === false && !live
                ? "text-shu underline decoration-wavy decoration-1 underline-offset-4"
                : "text-muted"
          }
        >
          <Ruby s={p.src} />
        </span>
      ))}
    </p>
  );
}

function TranscriptView({ t, revealed }: { t: Transcript; revealed: boolean }) {
  const live = t.state !== "done";
  const { result: r, problem } = t;
  if (t.state === "off") return null;
  return (
    <div className="space-y-2 rounded-2xl bg-page p-4" aria-live="polite">
      {r && !live && revealed && (
        <p className={`text-lg font-bold ${r.score >= 90 ? "text-paste" : r.score >= 60 ? "text-edit" : "text-shu"}`}>
          Khớp {r.score}%{r.score >= 90 ? ", rất tốt" : r.score >= 60 ? ", gần đúng rồi" : ", thử lại nhé"}
        </p>
      )}
      <div>
        <p className="text-sm font-semibold text-muted">Bạn nói</p>
        {r ? (
          <p lang="ja" className="ja font-semibold">
            {r.heard}
          </p>
        ) : (
          !problem && (
            <p className="py-1 text-muted">{live ? "Đang nghe, bạn nói đi..." : "Máy không nghe rõ. Hãy nói to hơn hoặc lại gần micro."}</p>
          )
        )}
      </div>
      {r && revealed && (
        <div>
          <p className="text-sm font-semibold text-muted">Câu mẫu</p>
          <Target r={r} live={live} />
        </div>
      )}
      {problem && <p className="text-sm text-shu">{problem}</p>}
    </div>
  );
}

/** Ghi âm rồi nghe lại cạnh giọng mẫu. Khi chưa `revealed` thì giấu kết quả để không lộ đáp án. */
export function Recorder({
  text,
  furigana,
  revealed = true,
  onStart,
  onDone,
  ref,
}: {
  text: string;
  furigana: string;
  revealed?: boolean;
  /** Gọi ngay khi bấm ghi, kể cả ghi lại, để nơi dùng giấu đáp án. */
  onStart?: () => void;
  onDone?: () => void;
  ref?: Ref<RecorderHandle>;
}) {
  const { liveText, iosText } = useStore();
  const ios = useIsIos();
  const canChoose = ios && canTranscribe();
  const mode = ios ? (canChoose && iosText ? "text" : "audio") : liveText ? "both" : "audio";
  const { status, url, transcript, error, start, stop } = useRecorder(furigana, mode, onDone);
  const audio = useRef<HTMLAudioElement>(null);
  const recording = status === "recording";

  const toggle = () => {
    if (recording) stop();
    else if (status === "idle") {
      audio.current?.pause();
      onStart?.();
      void start();
    }
  };
  useImperativeHandle(ref, () => ({ toggle }));
  useEffect(() => stopSpeaking, []);

  const playMine = () => {
    stopSpeaking();
    const a = audio.current;
    if (!a) return;
    a.currentTime = 0;
    void a.play().catch(() => {});
  };
  const playModel = (then?: () => void) => {
    audio.current?.pause();
    speak(text, then);
  };

  const small = "btn px-2 text-[0.95rem]";
  return (
    <div className="space-y-3">
      {canChoose && (
        <div role="group" aria-label="Cách luyện" className="grid grid-cols-2 gap-2">
          {[
            { label: "Ghi âm", value: false },
            { label: "Kiểm tra bằng chữ", value: true },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={iosText === o.value}
              disabled={status !== "idle"}
              onClick={() => update({ iosText: o.value })}
              className={`min-h-11 rounded-xl border px-2 text-[0.95rem] ${iosText === o.value ? "border-shu font-bold text-shu" : "border-line text-muted"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={toggle}
        disabled={status === "starting"}
        className={`btn w-full border-2 border-shu ${recording ? "bg-shu text-card" : "bg-card text-shu"}`}
      >
        {recording ? <span className="rec-dot" /> : <Icon name="mic" />}
        {mode === "text"
          ? recording
            ? "Đang nghe, bấm để dừng"
            : transcript.state === "off"
              ? "Nói để kiểm tra"
              : "Nói lại"
          : recording
            ? "Đang ghi, bấm để dừng"
            : status === "starting"
              ? "Đang mở micro"
              : url
                ? "Ghi âm lại"
                : "Ghi âm giọng mình"}
      </button>
      {status === "idle" && !url && !error && mode !== "audio" && transcript.state === "off" && (
        <p className="text-sm text-muted">
          {TRANSCRIBE_NOTICE} {ios ? "Chọn Ghi âm nếu không muốn." : "Có thể tắt trong Cài đặt."}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-shu">
          {error}
        </p>
      )}
      <TranscriptView t={transcript} revealed={revealed} />
      {url && <audio ref={audio} src={url} className="hidden" />}
      {!url && revealed && transcript.state === "done" && (
        <button type="button" onClick={() => playModel()} className="btn w-full bg-copy-bg text-copy">
          <Icon name="sound" />
          Nghe mẫu
        </button>
      )}
      {url && revealed && (
        <div className="reveal grid grid-cols-3 gap-2">
          <button type="button" onClick={() => playModel()} className={`${small} bg-copy-bg text-copy`}>
            Mẫu
          </button>
          <button type="button" onClick={playMine} className={`${small} bg-edit-bg text-edit`}>
            Giọng mình
          </button>
          <button type="button" onClick={() => playModel(playMine)} className={`${small} bg-repeat-bg text-repeat`}>
            Cả hai
          </button>
        </div>
      )}
    </div>
  );
}
