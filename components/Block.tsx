import type { ReactNode } from "react";

const KANJI = { copy: "写", edit: "直", repeat: "反" } as const;

/** Khối của một bước, có dải tiêu đề hoa văn. */
export function Block({
  tone,
  title,
  hint,
  children,
}: {
  tone: keyof typeof KANJI;
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className={`card tone-${tone} overflow-hidden`}>
      <div className="flex items-center gap-3 bg-(--tone-bg) px-4 py-2 text-(--tone) sm:px-6">
        <span lang="ja" aria-hidden="true" className="mincho grid size-9 shrink-0 place-items-center rounded-full bg-(--tone) text-xl leading-none font-bold text-card">
          {KANJI[tone]}
        </span>
        <div>
          <h2 className="leading-tight font-bold tracking-wider">{title}</h2>
          <p className="text-sm">{hint}</p>
        </div>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
