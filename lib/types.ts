export type Jp = { text: string; furigana: string; reading: string };
export type Sentence = Jp & { vi: string };

export type Register = Jp & { to: "boss" | "colleague" | "junior"; label: string };
export type Substitution = Jp & { vi: string; topic: string | null };

export type Pattern = Jp & {
  id: string;
  vi: string;
  note: string;
  examples: Sentence[];
  registers: Register[];
  substitutions: Substitution[];
  practice: Sentence[];
};

export type Day = {
  day: number;
  title: string;
  situation: string;
  keywords: Jp | null;
  patterns: Pattern[];
  personalExamples: Sentence[];
  buildUp: Sentence[];
  buildUpNote: string | null;
  qa: { question: Sentence; answer: Sentence; why: Sentence; askBack: Sentence };
};

export type Appendix = {
  id: "catchphrases" | "situations";
  title: string;
  groups: { title: string; sentences: (Sentence & { id: string })[] }[];
};

export type Data = {
  title: string;
  version: number;
  days: Day[];
  appendices: Appendix[];
};
