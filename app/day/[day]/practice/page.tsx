import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayGate } from "@/components/DayGate";
import { Icon } from "@/components/Icon";
import { Practice, type Card } from "@/components/Practice";
import { Ruby } from "@/components/Ruby";
import { dayParams, getDay } from "@/lib/data";
import type { Sentence } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = dayParams;

export async function generateMetadata({ params }: PageProps<"/day/[day]/practice">): Promise<Metadata> {
  const d = getDay((await params).day);
  return { title: d && `Luyện phản xạ ngày ${d.day}` };
}

// Chỉ lấy các trường thẻ cần, không truyền cả câu xuống client.
const card = (kind: string, { text, furigana, vi }: Sentence): Card => ({ kind, text, furigana, vi });

export default async function PracticePage({ params }: PageProps<"/day/[day]/practice">) {
  const d = getDay((await params).day);
  if (!d) notFound();
  const cards = [
    ...d.patterns.flatMap((p) => p.examples.map((s) => card("Ví dụ", s))),
    ...d.patterns.flatMap((p) => p.practice.map((s) => card("Luyện tập", s))),
    card("Hỏi đáp: hỏi", d.qa.question),
    card("Hỏi đáp: đáp", d.qa.answer),
    card("Hỏi đáp: tại sao", d.qa.why),
    card("Hỏi đáp: hỏi ngược", d.qa.askBack),
  ];

  return (
    <DayGate day={d.day}>
      <div className="flex min-h-[calc(100dvh-12.5rem)] sm:min-h-[calc(100dvh-9rem)] flex-col">
        <Link href={`/day/${d.day}`} className="-mt-2 flex min-h-11 items-center gap-1 text-muted">
          <Icon name="back" />
          <span>Ngày {d.day}: <Ruby s={d.title} /></span>
        </Link>
        <h1 className="heading mb-3">Luyện phản xạ</h1>
        <Practice key={d.day} day={d.day} cards={cards} />
      </div>
    </DayGate>
  );
}
