"use client";

import { useTranslations } from "next-intl";
import { RailToc } from "@/components/ui/rail-toc";
import type { DocumentHeading } from "@/features/documents/document-read";

const INDENT = { 0: "pl-0", 1: "pl-3", 2: "pl-6" } as const;

/** Heading depth relative to the shallowest heading, so a text of only h2/h3 starts flush. */
function depths(headings: DocumentHeading[]) {
  const top = Math.min(...headings.map((h) => h.level));
  return headings.map((h) => (h.level - top) as 0 | 1 | 2);
}

/**
 * Document outline: the rail (Rare UI) in the reader's left column on wide
 * screens, a collapsed list above the paper otherwise. Hidden under two headings.
 */
export function TableOfContents({
  headings,
  variant,
}: {
  headings: DocumentHeading[];
  variant: "aside" | "inline";
}) {
  const t = useTranslations("reader");
  if (headings.length < 2) return null;
  const depth = depths(headings);

  if (variant === "aside") {
    return (
      <RailToc
        title={t("contents")}
        items={headings.map((h, i) => ({
          id: h.id,
          label: h.text,
          depth: depth[i],
        }))}
        className="max-w-64"
      />
    );
  }

  return (
    <details className="mb-4 border border-border px-3 py-2 lg:hidden">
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
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
