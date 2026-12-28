"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { activeDay } from "@/lib/unlock";
import { Icon } from "./Icon";

/** Menu chính: dưới đáy màn hình trên điện thoại, trong đầu trang trên máy tính. */
export function Nav({ place }: { place: "top" | "bottom" }) {
  const path = usePathname();
  const currentDay = activeDay(useStore());
  const practicing = path.includes("/practice");
  const items = [
    { href: "/", label: "Trang chủ", icon: "home", active: path === "/", tone: "tone-shu" },
    { href: `/day/${currentDay}`, label: "Bài học", icon: "book", active: path.startsWith("/day/") && !practicing, tone: "tone-copy" },
    { href: `/day/${currentDay}/practice`, label: "Luyện nói", icon: "mic", active: practicing, tone: "tone-repeat" },
    { href: "/stamps", label: "Sổ dấu", icon: "stamp", active: path === "/stamps", tone: "tone-edit" },
    { href: "/phrases", label: "Câu hay", icon: "chat", active: path.startsWith("/phrases"), tone: "tone-teal" },
  ] as const;

  if (place === "top") {
    return (
      <nav aria-label="Menu chính" className="hidden gap-1 sm:flex">
        {items.map((i) => (
          <Link
            key={i.label}
            href={i.href}
            aria-current={i.active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[0.95rem] font-semibold whitespace-nowrap ${i.tone} ${i.active ? "bg-(--tone) text-card" : "hover:bg-page"}`}
          >
            <Icon name={i.icon} />
            {i.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Menu chính" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] sm:hidden">
      <div className="grid grid-cols-5">
        {items.map((i) => (
          <Link
            key={i.label}
            href={i.href}
            aria-current={i.active ? "page" : undefined}
            className={`flex h-17 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${i.tone} ${i.active ? "text-(--tone)" : "text-muted"}`}
          >
            <span className={`grid h-8 w-12 place-items-center rounded-full ${i.active ? "bg-(--tone) text-card" : "text-(--tone)"}`}>
              <Icon name={i.icon} />
            </span>
            {i.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
