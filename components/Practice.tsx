"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { speak, stopSpeaking } from "@/lib/speech";
import { logStudy } from "@/lib/store";
import { DayActions } from "./DayActions";
import { WellDoneStamp } from "./Decor";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Recorder, type RecorderHandle } from "./Recorder";
import { Ruby } from "./Ruby";

export type Card = { kind: string; text: string; furigana: string; vi: string };

type Round = { queue: number[]; flipped: boolean; missed: number[]; turn: number };

export function Practice({ day, cards }: { day: number; cards: Card[] }) {
  const start = (): Round => ({ queue: cards.map((_, i) => i), flipped: false, missed: [], turn: 0 });
  const [round, setRound] = useState<Round>(start);
  const { queue, flipped, missed, turn } = round;
  const recorder = useRef<RecorderHandle>(null);
  const card = queue.length > 0 ? cards[queue[0]] : undefined;
  const done = cards.length - queue.length;

  const flip = () => setRound((r) => ({ ...r, flipped: !r.flipped }));

  // Chỉ chấm được sau khi đã lật; kiểm tra trong updater để bấm nhanh không chấm hai thẻ.
  const answer = (ok: boolean) => {
    stopSpeaking();
    if (flipped) logStudy();
    setRound((r) => {
      if (!r.flipped || r.queue.length === 0) return r;
      const [head, ...rest] = r.queue;
      return {
        queue: ok ? rest : [...rest, head],
        flipped: false,
        turn: r.turn + 1,
        missed: ok || r.missed.includes(head) ? r.missed : [...r.missed, head],
      };
    });
  };

  useEffect(() => {
    if (!card) return;
    const ignore = (e: KeyboardEvent) =>
      e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && !!e.target.closest("header, nav"));
    const onDown = (e: KeyboardEvent) => {
      if (ignore(e)) return;
      if (e.code === "Space") e.preventDefault();
      if (e.repeat) return;
      if (e.code === "Space") flip();
      else if (e.key === "1") answer(false);
      else if (e.key === "2") answer(true);
      else if (e.key.toLowerCase() === "r") recorder.current?.toggle();
      else if (e.key.toLowerCase() === "p" && flipped) speak(card.text);
    };
    // Nút đang focus tự "click" khi nhả Space, chặn lại để không lật hai lần.
    const onUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && !ignore(e)) e.preventDefault();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [card, flipped]);

  useEffect(() => stopSpeaking, []);

  if (!card) {
    return (
      <div className="space-y-3">
        <div className="card mb-6 px-5 py-8 text-center">
          <div className="flex items-end justify-center gap-2">
            <Mascot mood="cheer" className="w-32" />
            <WellDoneStamp />
          </div>
          <h2 className="heading mt-4 text-2xl!">Xong lượt này</h2>
          <p className="mt-1 text-muted">
            Nói được ngay {cards.length - missed.length}/{cards.length} câu.
          </p>
        </div>
        {missed.length > 0 && (
          <button
            type="button"
            onClick={() => setRound({ queue: missed, flipped: false, missed: [], turn: 0 })}
            className="btn w-full bg-repeat text-card"
          >
            Chỉ luyện {missed.length} câu chưa được
          </button>
        )}
        <button type="button" onClick={() => setRound(start())} className="btn w-full bg-repeat-bg text-repeat">
          Luyện lại cả lượt
        </button>
        <DayActions day={day} />
        <Link href={`/day/${day}`} className="btn w-full text-muted">
          Về bài ngày {day}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center gap-3">
        {/* Tàu chạy dần tới ga cuối theo số câu nói được */}
        <div className="relative flex-1 pr-9">
          <progress className="bar bar-repeat" max={cards.length} value={done} aria-label="Số thẻ đã nói được" />
          <svg viewBox="0 0 44 28" className="absolute -top-2.5 w-11 transition-[left] duration-500" style={{ left: `calc(${done / cards.length} * (100% - 2.75rem))` }} aria-hidden="true">
            <rect x="1" y="2" width="42" height="21" rx="7" fill="var(--kin)" />
            <path d="M6 7h8v7H6zM18 7h8v7h-8zM30 7h6q2 0 2 2v5h-8z" fill="var(--kon)" />
            <circle cx="12" cy="24" r="3.5" fill="var(--repeat)" />
            <circle cx="32" cy="24" r="3.5" fill="var(--repeat)" />
          </svg>
        </div>
        <p className="display text-sm">
          {done}/{cards.length}
        </p>
      </div>

      <div key={`card-${turn}`} className="flip flex min-h-72 flex-1 sm:max-h-112" data-flipped={flipped || undefined} aria-live="polite">
        <div className="flip-inner w-full">
          <div className="flip-face card bg-repeat! text-card" aria-hidden={flipped}>
            <p className="mx-auto mt-4 rounded-full bg-card px-4 py-1 text-sm font-bold text-repeat">{card.kind}</p>
            <div className="flex flex-1 flex-col justify-center px-5 py-4">
              <p className="text-2xl leading-snug font-bold text-balance">
                <Ruby s={card.vi} />
              </p>
              <div className="mt-5 flex items-end gap-3">
                <Mascot className="w-20" />
                <p className="flex-1 pb-1 text-left text-[0.95rem]">Nói thành tiếng bằng tiếng Nhật rồi mới lật. Ghi âm nếu muốn so với câu mẫu.</p>
              </div>
            </div>
          </div>
          {/* Mặt sau chỉ có chữ khi đã lật, để đáp án không lộ */}
          <div className="flip-face flip-back card" aria-hidden={!flipped}>
            {flipped && (
              <>
                <p className="mx-auto mt-4 rounded-full bg-paste px-4 py-1 text-sm font-bold text-card">Đáp án</p>
                <div className="flex flex-1 flex-col items-center justify-center px-5 py-4">
                  <p lang="ja" className="ja ja-big">
                    <Ruby s={card.furigana} />
                  </p>
                  <p className="mt-2 text-muted">
                    <Ruby s={card.vi} />
                  </p>
                  <button type="button" onClick={() => speak(card.text)} className="btn mt-4 bg-copy-bg text-copy">
                    <Icon name="sound" />
                    Nghe
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Recorder
        key={turn}
        ref={recorder}
        text={card.text}
        furigana={card.furigana}
        revealed={flipped}
        onStart={() => setRound((r) => ({ ...r, flipped: false }))}
        onDone={() => setRound((r) => ({ ...r, flipped: true }))}
      />

      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => answer(false)} className="btn btn-lg bg-edit text-card">
            Chưa được
          </button>
          <button type="button" onClick={() => answer(true)} className="btn btn-lg bg-paste text-card">
            Nói được
          </button>
        </div>
      ) : (
        <button type="button" onClick={flip} className="btn btn-lg w-full bg-kin text-kon">
          Lật xem tiếng Nhật
        </button>
      )}
      <p className="hidden justify-center gap-4 text-sm text-muted sm:flex">
        <span><kbd>Space</kbd> lật</span>
        <span><kbd>1</kbd> chưa được</span>
        <span><kbd>2</kbd> nói được</span>
        <span><kbd>P</kbd> nghe</span>
        <span><kbd>R</kbd> ghi âm</span>
      </p>
    </div>
  );
}
