// Chỉ import từ Server Component: file JSON khoảng 1,7 MB.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Data, Day } from "./types";

const data: Data = JSON.parse(
  readFileSync(join(process.cwd(), "data", "kaiwa_data.json"), "utf8"),
);

export const days = data.days;
export const appendices = data.appendices;

const byNumber = new Map(days.map((d) => [d.day, d]));

export function getDay(param: string): Day | undefined {
  return byNumber.get(Number(param));
}

export function dayParams() {
  return days.map((d) => ({ day: String(d.day) }));
}
