import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Block } from "@/components/Block";
import { DayActions } from "@/components/DayActions";
import { Icon } from "@/components/Icon";
import { Line } from "@/components/Line";
import { RepeatArea, RepeatLine } from "@/components/Repeat";
import { Ruby } from "@/components/Ruby";
import { SpeakButton, SpeakTile } from "@/components/SpeakButton";
import { Tabs, type Tab } from "@/components/Tabs";
import { dayParams, getDay } from "@/lib/data";
import { phaseOf } from "@/lib/phases";
import type { Pattern, Sentence, Substitution } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = dayParams;

export async function generateMetadata({ params }: PageProps<"/day/[day]">): Promise<Metadata> {
  const d = getDay((await params).day);
  return { title: d && `Ngày ${d.day}: ${d.title}` };
}

function byTopic(items: Substitution[]) {
  const groups = new Map<string | null, Substitution[]>();
  for (const s of items) groups.set(s.topic, [...(groups.get(s.topic) ?? []), s]);
  return [...groups];
}

function PatternPanel({ p }: { p: Pattern }) {
  const tabs: Tab[] = [
    {
      label: "PASTE",
      tone: "paste",
      panel: (
        <div className="space-y-2.5">
          <p className="text-sm text-muted">Tự ghép miệng vào ô trống, bấm để nghe</p>
          {byTopic(p.substitutions).map(([topic, items]) => (
            <div key={topic ?? ""}>
              {topic && (
                <h4 className="mb-1 text-sm font-semibold text-muted">
                  <Ruby s={topic} />
                </h4>
              )}
              <ul className="grid grid-cols-2 gap-2 [&>li:last-child:nth-child(odd)]:col-span-2">
                {items.map((s) => (
                  <li key={s.text}>
                    <SpeakTile text={s.text}>
                      <span lang="ja" className="ja ja-tile">
                        <Ruby s={s.furigana} />
                      </span>
                      <span className="meaning text-sm text-muted">
                        <Ruby s={s.vi} />
                      </span>
                    </SpeakTile>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ),
    },
    {
      label: "Ví dụ",
      tone: "teal",
      panel: (
        <div className="rows tone-teal">
          {p.examples.map((s) => (
            <Line key={s.text} s={s} vi={s.vi} />
          ))}
        </div>
      ),
    },
  ];
  if (p.registers.length > 0) {
    tabs.push({
      label: "Cách nói",
      tone: "sakura",
      panel: (
        <>
          <h3 className="text-sm text-muted">Ba cách nói, đổi theo người nghe</h3>
          <div className="rows tone-sakura">
            {p.registers.map((r) => (
              <Line key={r.to} s={r} label={r.label} />
            ))}
          </div>
        </>
      ),
    });
  }
  return (
    <div className="space-y-3">
      <Block tone="copy" title="COPY" hint="Nghe và nói theo nguyên mẫu">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p lang="ja" className="ja ja-big">
              <Ruby s={p.furigana} />
            </p>
            <p className="meaning text-muted">
              <Ruby s={p.vi} />
            </p>
          </div>
          <div className="solid-speak">
            <SpeakButton text={p.text} />
          </div>
        </div>
        <p className="note mt-3 border-t border-line pt-2">
          <Ruby s={p.note} />
        </p>
      </Block>
      <div className={`card tone-paste p-3 sm:p-5`}>
        <Tabs tabs={tabs} label="Luyện với mẫu câu" />
      </div>
    </div>
  );
}

/** Hỏi đáp dạng hội thoại: người kia bên trái, mình bên phải. */
function Bubble({ s, label, mine }: { s: Sentence; label: string; mine?: boolean }) {
  return (
    <div className={`flex ${mine ? "justify-end pl-6" : "pr-6"}`}>
      <div className={`rounded-2xl px-3.5 py-1.5 ${mine ? "bubble-mine rounded-br-sm bg-repeat-bg" : "rounded-bl-sm bg-page"}`}>
        <RepeatLine text={s.text} furigana={s.furigana} vi={s.vi} label={label} />
      </div>
    </div>
  );
}

export default async function DayPage({ params }: PageProps<"/day/[day]">) {
  const d = getDay((await params).day);
  if (!d) notFound();
  const prev = getDay(String(d.day - 1));
  const next = getDay(String(d.day + 1));
  const phase = phaseOf(d.day);
  const hasEdit = d.personalExamples.length > 0 || d.buildUp.length > 0;

  const tabs: Tab[] = d.patterns.map((p, i) => ({
    label: `Mẫu ${i + 1}`,
    kanji: "一二三"[i],
    tone: "copy",
    panel: <PatternPanel p={p} />,
  }));

  if (hasEdit) {
    tabs.push({
      label: "EDIT",
      kanji: "直",
      tone: "edit",
      panel: (
        <Block tone="edit" title="EDIT" hint="Đổi thành chuyện của chính bạn">
          <Tabs
            label="Cá nhân hóa"
            tabs={[
              {
                label: "Chuyện của mình",
                tone: "edit",
                panel: (
                  <div className="rows tone-edit">
                    {d.personalExamples.map((s) => (
                      <Line key={s.text} s={s} vi={s.vi} />
                    ))}
                  </div>
                ),
              },
              {
                label: "Nói dài dần",
                tone: "edit",
                panel: (
                  <div className="tone-edit space-y-4 pt-1">
                    <ol className="steps">
                      {d.buildUp.map((s) => (
                        <li key={s.text}>
                          <Line s={s} vi={s.vi} />
                        </li>
                      ))}
                    </ol>
                    {d.buildUpNote && (
                      <p className="note rounded-xl bg-edit-bg px-4 py-2">
                        <Ruby s={d.buildUpNote} />
                      </p>
                    )}
                    {d.keywords && <Line s={d.keywords} label="Từ khóa để nhớ mạch nói" />}
                  </div>
                ),
              },
            ]}
          />
        </Block>
      ),
    });
  }

  tabs.push({
    label: "REPEAT",
    kanji: "反",
    tone: "repeat",
    panel: (
      <div className="space-y-3">
        <Block tone="repeat" title="REPEAT" hint="Nói thành tiếng, ghi âm để so với câu mẫu">
          <RepeatArea practiceHref={`/day/${d.day}/practice`}>
            <Tabs
              label="Nội dung ôn"
              tabs={[
                {
                  label: "Hỏi đáp",
                  tone: "repeat",
                  panel: (
                    <div className="tone-repeat space-y-2">
                      <Bubble s={d.qa.question} label="Hỏi" />
                      <Bubble s={d.qa.answer} label="Đáp" mine />
                      <Bubble s={d.qa.why} label="Tại sao" mine />
                      <Bubble s={d.qa.askBack} label="Hỏi ngược" mine />
                    </div>
                  ),
                },
                ...d.patterns.map(
                  (p, i): Tab => ({
                    label: `Câu mẫu ${i + 1}`,
                    tone: "repeat",
                    panel: (
                      <div className="rows tone-repeat">
                        {p.practice.map((s) => (
                          <RepeatLine key={s.text} text={s.text} furigana={s.furigana} vi={s.vi} />
                        ))}
                      </div>
                    ),
                  }),
                ),
              ]}
            />
          </RepeatArea>
        </Block>
        <DayActions day={d.day} />
      </div>
    ),
  });

  const arrow = "grid size-11 shrink-0 place-items-center rounded-full bg-page text-muted";

  return (
    <article>
      <header className="card p-4 sm:p-6">
        <nav aria-label="Chuyển ngày" className="flex items-center justify-between gap-2">
          {prev ? (
            <Link href={`/day/${prev.day}`} aria-label={`Ngày ${prev.day}`} className={arrow}>
              <Icon name="back" />
            </Link>
          ) : (
            <span className="size-11" />
          )}
          <p className="text-center text-sm leading-snug text-muted">
            <span className="block text-lg font-bold text-shu">Ngày {d.day}</span>
            {phase.name}
          </p>
          {next ? (
            <Link href={`/day/${next.day}`} aria-label={`Ngày ${next.day}`} className={arrow}>
              <Icon name="chevron" />
            </Link>
          ) : (
            <span className="size-11" />
          )}
        </nav>
        <div className="mt-2 flex items-center gap-3">
          <span
            lang="ja"
            aria-hidden="true"
            className="shippo mincho grid size-14 shrink-0 place-items-center rounded-2xl text-3xl leading-none font-bold text-white"
            style={{ backgroundColor: phase.color }}
          >
            {phase.kanji}
          </span>
          <div className="min-w-0">
            <h1 className="text-xl leading-tight font-bold text-balance sm:text-2xl">
              <Ruby s={d.title} />
            </h1>
            <p className="mt-0.5 leading-snug text-muted">
              <Ruby s={d.situation} />
            </p>
          </div>
        </div>
      </header>
      <Tabs key={d.day} tabs={tabs} label="Các bước của bài" steps />
    </article>
  );
}
