import { PHASES } from "./phases";

/** Bộ đồ của Mochi. `phase` là ngày đầu của giai đoạn phải thuộc hết để mở, null là có sẵn. */
export const SKINS = [
  { id: "scarf", name: "Khăn đỏ", phase: null },
  { id: "hachimaki", name: "Băng đô quyết tâm", phase: 1 },
  { id: "headphones", name: "Tai nghe", phase: 11 },
  { id: "engineer", name: "Kỹ sư IT", phase: 21 },
  { id: "sakura", name: "Lông kem cài hoa", phase: 31 },
  { id: "samurai", name: "Samurai lông đen", phase: 41 },
  { id: "happi", name: "Áo lễ hội happi", phase: 51 },
  { id: "kasa", name: "Nón lữ khách", phase: 61 },
  { id: "graduate", name: "Mũ tốt nghiệp", phase: 101 },
] as const;

export type Skin = (typeof SKINS)[number];
export type SkinId = Skin["id"];

type Learned = Record<number, unknown>;

export function isUnlocked(skin: Skin, learned: Learned) {
  const p = PHASES.find((x) => x.from === skin.phase);
  if (!p) return true;
  for (let d = p.from; d <= p.to; d++) if (!learned[d]) return false;
  return true;
}

export const skinOfPhase = (from: number) => SKINS.find((s) => s.phase === from)!;

/** Bỏ đánh dấu làm khoá lại bộ đang mặc thì Mochi quay về khăn đỏ. */
export function wornSkin(s: { skin: SkinId; learned: Learned }): SkinId {
  const skin = SKINS.find((x) => x.id === s.skin);
  return skin && isUnlocked(skin, s.learned) ? skin.id : "scarf";
}
