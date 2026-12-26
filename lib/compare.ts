// So câu máy nghe được với câu mẫu. Thuần tính toán, không phụ thuộc trình duyệt.

export type Part = { src: string; ok: boolean | null }; // null: dấu câu, không chấm
export type Comparison = { parts: Part[]; score: number; heard: string };

const DIGITS: Record<string, string> = { 一: "1", 二: "2", 三: "3", 四: "4", 五: "5", 六: "6", 七: "7", 八: "8", 九: "9", 十: "10" };

/** Bỏ dấu câu, đưa katakana về hiragana, số Hán về số thường. */
function norm(s: string) {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[一二三四五六七八九十]/g, (c) => DIGITS[c])
    .replace(/[^\p{L}\p{N}ー]/gu, "");
}

/** Cụm có furigana được khớp theo chữ Hán hoặc cách đọc, vì máy nghe có thể viết kiểu nào cũng được. */
function tokenize(furigana: string) {
  return Array.from(furigana.matchAll(/([一-龯々]+)\{([^}]+)\}|./gsu), (m) => ({
    src: m[0],
    forms: (m[1] ? [m[1], m[2]] : [m[0]]).map(norm).filter(Boolean),
    weight: norm(m[2] ?? m[0]).length,
  }));
}

function align(furigana: string, heardRaw: string): Comparison {
  const tokens = tokenize(furigana);
  const heard = norm(heardRaw);
  const n = tokens.length;
  const m = heard.length;
  // best[i][j]: điểm cao nhất khi khớp từ token i với phần nghe được từ vị trí j
  const best = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const take = (i: number, j: number) => {
    let top = -1;
    let len = 0;
    for (const f of tokens[i].forms) {
      if (!heard.startsWith(f, j)) continue;
      const v = tokens[i].weight + best[i + 1][j + f.length];
      if (v > top) [top, len] = [v, f.length];
    }
    return { top, len };
  };
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m; j >= 0; j--) {
      best[i][j] = Math.max(best[i + 1][j], j < m ? best[i][j + 1] : 0, take(i, j).top);
    }
  }
  const parts: Part[] = [];
  const push = (src: string, ok: boolean | null) => {
    const prev = parts.at(-1);
    if (prev && prev.ok === ok) prev.src += src;
    else parts.push({ src, ok });
  };
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (tokens[i].forms.length === 0) {
      push(tokens[i].src, null);
      continue;
    }
    while (j < m && best[i][j] === best[i][j + 1]) j++;
    const t = take(i, j);
    const ok = t.top >= 0 && t.top === best[i][j];
    push(tokens[i].src, ok);
    if (ok) j += t.len;
  }
  const total = tokens.reduce((s, t) => s + t.weight, 0);
  return { parts, score: total ? Math.round((best[0][0] / total) * 100) : 0, heard: heardRaw };
}

/** Máy nghe trả về vài phương án, lấy phương án gần câu mẫu nhất. */
export function compare(furigana: string, candidates: string[]): Comparison | null {
  return candidates
    .filter((c) => norm(c))
    .map((c) => align(furigana, c))
    .reduce<Comparison | null>((a, b) => (a && a.score >= b.score ? a : b), null);
}
