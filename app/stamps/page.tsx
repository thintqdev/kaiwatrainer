import type { Metadata } from "next";
import { StampBook } from "@/components/StampBook";
import { days } from "@/lib/data";

export const metadata: Metadata = { title: "Sổ dấu" };

export default function StampsPage() {
  return <StampBook days={days.map(({ day, title }) => ({ day, title }))} />;
}
