"use client";

import { PencilRuler } from "lucide-react";
import { useTranslations } from "next-intl";
import { ContentsPanel } from "@/components/reader/contents-panel";
import { RailToc } from "@/components/ui/rail-toc";
import type { DocumentHeading } from "@/features/documents/document-read";
import type { OutlineEntry } from "@/features/tutorial/outline";

const INDENT = { 0: "pl-0", 1: "pl-3", 2: "pl-6" } as const;

/** Heading depth relative to the shallowest heading, so a text of only h2/h3 starts flush. */
function depths(headings: DocumentHeading[]) {
  const top = Math.min(...headings.map((h) => h.level));
  return headings.map((h) => (h.level - top) as 0 | 1 | 2);
}

/** A line's text; exercises carry the icon of their block, and say what they are to who cannot see it. */
function EntryLabel({ entry }: { entry: OutlineEntry }) {
  const t = useTranslations("exercises");
  const ta = useTranslations("assessment");
  if (!entry.kind) return entry.text;
  const kind = entry.kind === "assessment" ? ta("title") : t("title");
  return (
    <span className="inline-flex max-w-full items-start gap-1.5">
      <PencilRuler aria-hidden className="mt-[0.2em] size-3.5 shrink-0" />
      <span className="min-w-0 break-words">
        {entry.text && <span className="sr-only">{kind}: </span>}
        {entry.text || kind}
      </span>
    </span>
  );
}

/**
 * Document outline: the rail (Rare UI) in the reader's left column on wide
 * screens, a collapsed list above the paper otherwise. Hidden under two entries.
 */
export function TableOfContents({
  headings,
  variant,
  minutes,
}: {
  headings: OutlineEntry[];
  variant: "aside" | "inline";
  /** Reading time, for the panel's meta line. */
  minutes?: number;
}) {
  const t = useTranslations("reader");
  if (headings.length < 2) return null;
  const depth = depths(headings);
  const sections = headings.filter((h) => !h.kind).length;

  if (variant === "aside") {
    return (
      <ContentsPanel
        title={t("contents")}
        meta={[
          sections ? t("sections", { count: sections }) : null,
          minutes ? t("readingTime", { minutes }) : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        footer="Blklight"
      >
        <RailToc
          title={t("contents")}
          items={headings.map((h, i) => ({
            id: h.id,
            label: <EntryLabel entry={h} />,
            depth: depth[i],
          }))}
          className="w-full [&_[data-slot=rail-toc-title]]:hidden"
        />
      </ContentsPanel>
    );
  }

  return (
    <details className="mb-4 border border-border px-3 py-2 xl:hidden">
      <summary className="cursor-pointer font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {t("contents")}
      </summary>
      <nav aria-label={t("contents")} className="mt-3">
        <ol className="flex flex-col gap-1.5 text-sm">
          {headings.map((h, i) => (
            <li key={h.id} className={INDENT[depth[i]]}>
              <a
                href={`#${h.id}`}
                className="block leading-snug text-muted-foreground hover:text-foreground focus-visible:outline-solid"
              >
                <EntryLabel entry={h} />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
