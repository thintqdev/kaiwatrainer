import type { ReactNode } from "react";

const RE = /([一-龯々]+)\{([^}]+)\}|＿+/g;

/** Mọi chuỗi từ JSON (kể cả tiếng Việt) đều hiển thị qua component này. */
export function Ruby({ s }: { s: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(RE)) {
    out.push(s.slice(last, m.index));
    out.push(
      m[1] ? (
        <ruby key={m.index} lang="ja">
          {m[1]}
          <rt>{m[2]}</rt>
        </ruby>
      ) : (
        // Chỗ trống của mẫu câu, tô màu của PASTE.
        <span key={m.index} className="slot">
          {m[0]}
        </span>
      ),
    );
    last = m.index + m[0].length;
  }
  out.push(s.slice(last));
  return <>{out}</>;
}
