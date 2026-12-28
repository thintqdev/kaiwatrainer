"use client";

import { useState } from "react";
import { PHASES } from "@/lib/phases";
import type { Appendix } from "@/lib/types";
import { Line } from "./Line";
import { Ruby } from "./Ruby";

/** Mỗi lần hiện một nhóm để không phải cuộn dài. */
export function PhraseList({ appendices }: { appendices: Appendix[] }) {
  const [tab, setTab] = useState(0);
  const [group, setGroup] = useState(0);
  const { groups } = appendices[tab];
  const shown = groups[group];
  const color = (i: number) => PHASES[i % PHASES.length].color;

  return (
    <div className="space-y-3">
      <div className="card grid grid-cols-2 gap-1 rounded-[1.75rem]! p-1">
        {appendices.map((a, i) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={i === tab}
            onClick={() => {
              setTab(i);
              setGroup(0);
            }}
            className={`btn text-sm ${i === tab ? "bg-kon text-white dark:bg-kin dark:text-kon" : "text-muted"}`}
          >
            <Ruby s={a.title} />
          </button>
        ))}
      </div>
      <div key={tab} className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="Lọc theo nhóm">
        {groups.map((g, i) => (
          <button
            key={g.title}
            type="button"
            aria-pressed={group === i}
            onClick={(e) => {
              setGroup(i);
              e.currentTarget.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }}
            className={`min-h-11 shrink-0 rounded-full px-4 text-[0.95rem] font-semibold ${group === i ? "text-white" : "bg-card text-muted"}`}
            style={group === i ? { backgroundColor: color(i) } : undefined}
          >
            <Ruby s={g.title} />
          </button>
        ))}
      </div>
      <section key={shown.title} className="card tone-copy reveal overflow-hidden">
        <h2 className="heading px-4 py-3 text-lg! text-white sm:px-6" style={{ backgroundColor: color(group) }}>
          <Ruby s={shown.title} />
        </h2>
        <div className="rows px-4 pb-4 sm:px-6">
          {shown.sentences.map((s) => (
            <Line key={s.id} s={s} vi={s.vi} />
          ))}
        </div>
      </section>
    </div>
  );
}
