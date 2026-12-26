"use client";

import { isDue, markLearned, markReviewed, unmarkLearned, update, useStore } from "@/lib/store";
import { Icon } from "./Icon";

/** Nút đánh dấu đã thuộc / đã ôn, dùng ở trang ngày và cuối lượt luyện. */
export function DayActions({ day }: { day: number }) {
  const s = useStore();
  const learned = !!s.learned[day];
  return (
    <div className="space-y-2">
      {isDue(s, day) && (
        <button type="button" onClick={() => markReviewed(day)} className="btn w-full bg-repeat text-card">
          Đến hạn ôn: đánh dấu đã ôn
        </button>
      )}
      <div className="flex gap-2">
        {!learned && s.currentDay !== day && (
          <button type="button" onClick={() => update({ currentDay: day })} className="btn flex-1 bg-card text-copy">
            Học ngày này
          </button>
        )}
        <button
          type="button"
          aria-pressed={learned}
          onClick={() => (learned ? unmarkLearned(day) : markLearned(day))}
          className={`btn flex-1 ${learned ? "bg-paste-bg text-paste" : "bg-paste text-card"}`}
        >
          <Icon name="check" />
          {learned ? "Đã thuộc (bấm để bỏ)" : "Đã thuộc"}
        </button>
      </div>
    </div>
  );
}
