import type { Metadata } from "next";
import { PhraseList } from "@/components/PhraseList";
import { appendices } from "@/lib/data";

export const metadata: Metadata = { title: "Câu hay dùng" };

export default function PhrasesPage() {
  return (
    <>
      <h1 className="heading mb-4">Câu hay dùng</h1>
      <PhraseList appendices={appendices} />
    </>
  );
}
