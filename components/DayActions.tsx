"use client";

import Link from "next/link";
import { useState } from "react";
import { phaseOf } from "@/lib/phases";
import { isUnlocked, type Skin, skinOfPhase } from "@/lib/skins";
import { getState, isDue, markLearned, markReviewed, setCurrentDay, unmarkLearned, useStore } from "@/lib/store";
import { activeDay } from "@/lib/unlock";
import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { Sheet } from "./Sheet";
import { Stamp } from "./Stamp";
import { UnlockSheet } from "./Wardrobe";

/** Nút đánh dấu đã thuộc / đã ôn, dùng ở trang ngày và cuối lượt luyện. */
export function DayActions({ day }: { day: number }) {
  const s = useStore();
  const learned = !!s.learned[day];
  const [stamping, setStamping] = useState(false);
  // Bộ đồ vừa mở, hiện sau khi đóng bảng con dấu
  const [unlocked, setUnlocked] = useState<Skin | null>(null);
  const learn = () => {
    markLearned(day);
    const skin = skinOfPhase(phaseOf(day).from);
    if (isUnlocked(skin, getState().learned)) setUnlocked(skin);
    setStamping(true);
  };
  return (
    <div className="space-y-2">
      {stamping && <StampSheet day={day} hasGift={!!unlocked} onClose={() => setStamping(false)} />}
      {unlocked && !stamping && <UnlockSheet skin={unlocked} onClose={() => setUnlocked(null)} />}
      {isDue(s, day) && (
        <button type="button" onClick={() => markReviewed(day)} className="btn btn-lg w-full bg-repeat text-card">
          Đến hạn ôn: đánh dấu đã ôn
        </button>
      )}
      {learned ? (
        <div className="card flex items-center gap-3 p-3">
          <Stamp day={day} gold={s.learned[day].reviews >= 3} className="size-18" />
          <p className="flex-1 font-semibold">Đã thuộc, con dấu nằm trong sổ rồi</p>
          <button type="button" onClick={() => unmarkLearned(day)} className="min-h-11 px-2 text-sm font-semibold text-muted underline underline-offset-4">
            Bỏ dấu
          </button>
        </div>
      ) : (
        <button type="button" onClick={learn} className="btn btn-lg w-full bg-paste text-card">
          <Icon name="stamp" />
          Đã thuộc, đóng dấu
        </button>
      )}
      {!learned && activeDay(s) !== day && (
        <button type="button" onClick={() => setCurrentDay(day)} className="btn w-full bg-card text-copy">
          Học ngày này
        </button>
      )}
    </div>
  );
}

/** Khoảnh khắc đóng dấu: con dấu của ngày rơi xuống trang sổ. */
function StampSheet({ day, hasGift, onClose }: { day: number; hasGift: boolean; onClose: () => void }) {
  const s = useStore();
  const next = activeDay(s);
  return (
    <Sheet label={`Đã đóng dấu ngày ${day}`} onClose={onClose}>
      <div className="stamp-paper relative mx-auto grid h-60 place-items-center rounded-3xl bg-kin">
        <span className="size-52 rounded-full border-3 border-dashed border-kon/30" />
        <Stamp day={day} className="stamp-drop absolute size-52" />
        <Mascot mood="cheer" className="absolute right-3 bottom-0 w-20" />
      </div>
      <h2 className="heading mt-4 text-center text-2xl!">Cộp! Đã thuộc ngày {day}</h2>
      <p className="mt-1 text-center text-muted">Đây là con dấu thứ {Object.keys(s.learned).length} trong sổ của bạn.</p>
      {hasGift ? (
        <button type="submit" className="btn btn-lg mt-5 w-full bg-kin text-kon">
          Nhận quà của Mochi
        </button>
      ) : (
        <>
          {next !== day && (
            <Link href={`/day/${next}`} className="btn btn-lg mt-5 w-full bg-kin text-kon">
              Sang ngày {next}
              <Icon name="chevron" />
            </Link>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href="/stamps" className="btn bg-page">
              Xem sổ dấu
            </Link>
            <button type="submit" className="btn bg-page">
              Đóng
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}
