import type { ReactNode } from "react";

/** Khối của một bước, tiêu đề là dải màu đặc. */
export function Block({
  tone,
  title,
  hint,
  children,
}: {
  tone: "copy" | "edit" | "repeat";
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className={`card tone-${tone} overflow-hidden`}>
      <div className="flex flex-wrap items-baseline gap-x-3 bg-(--tone) px-4 py-2.5 text-card sm:px-6">
        <h2 className="display text-xl leading-tight">{title}</h2>
        <p className="text-sm">{hint}</p>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
