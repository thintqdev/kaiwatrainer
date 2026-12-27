"use client";

import { useState } from "react";
import { phaseOf } from "@/lib/phases";
import { isUnlocked, type Skin, skinOfPhase } from "@/lib/skins";
import { getState, isDue, markLearned, markReviewed, setCurrentDay, unmarkLearned, useStore } from "@/lib/store";
import { activeDay } from "@/lib/unlock";
import { Icon } from "./Icon";
import { UnlockSheet } from "./Wardrobe";

/** Nút đánh dấu đã thuộc / đã ôn, dùng ở trang ngày và cuối lượt luyện. */
export function DayActions({ day }: { day: number }) {
  const s = useStore();
  const learned = !!s.learned[day];
  const [unlocked, setUnlocked] = useState<Skin | null>(null);
  const learn = () => {
    markLearned(day);
    const skin = skinOfPhase(phaseOf(day).from);
    if (isUnlocked(skin, getState().learned)) setUnlocked(skin);
  };
  return (
    <div className="space-y-2">
      {unlocked && <UnlockSheet skin={unlocked} onClose={() => setUnlocked(null)} />}
      {isDue(s, day) && (
        <button type="button" onClick={() => markReviewed(day)} className="btn w-full bg-repeat text-card">
          Đến hạn ôn: đánh dấu đã ôn
        </button>
      )}
      <div className="flex gap-2">
        {!learned && activeDay(s) !== day && (
          <button type="button" onClick={() => setCurrentDay(day)} className="btn flex-1 bg-card text-copy">
            Học ngày này
          </button>
        )}
        <button
          type="button"
          aria-pressed={learned}
          onClick={() => (learned ? unmarkLearned(day) : learn())}
          className={`btn flex-1 ${learned ? "bg-paste-bg text-paste" : "bg-paste text-card"}`}
        >
          <Icon name="check" />
          {learned ? "Đã thuộc (bấm để bỏ)" : "Đã thuộc"}
        </button>
      </div>
    </div>
  );
}
