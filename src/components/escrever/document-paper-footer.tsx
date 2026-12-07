"use client";

import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { readingMinutes } from "@/lib/reading-time";

export interface DocumentPaperFooterProps {
  wordCount: number;
  charCount: number;
}

/** Status bar under the paper: same inverted, grained surface as the top bar. */
export function DocumentPaperFooter({
  wordCount,
  charCount,
}: DocumentPaperFooterProps) {
  const t = useTranslations("editor.paperFooter");
  const readingTime = readingMinutes(wordCount);

  return (
    <div className="relative flex items-center justify-between gap-4 rounded-b-xl bg-foreground px-5 py-3 font-mono text-[0.7rem] uppercase tracking-wider text-background letterhead-grain-noise letterhead-grain-overlay shadow-[0_-12px_24px_-10px_rgb(0_0_0/0.6)]">
      <div className="relative z-1 flex items-center gap-4 opacity-80">
        <span>{t("words", { count: wordCount })}</span>
        <span className="hidden sm:inline">
          {t("chars", { count: charCount })}
        </span>
      </div>
      <div className="relative z-1 flex items-center gap-2 opacity-80">
        <Clock aria-hidden className="size-3" />
        <span>{t("reading", { minutes: readingTime })}</span>
      </div>
    </div>
  );
}
