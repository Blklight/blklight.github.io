"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { DocumentHeading } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";

const INDENT = { 1: "pl-0", 2: "pl-3", 3: "pl-6" } as const;

function useCurrentHeading(ids: string[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;
    // The current section is the last heading that crossed the top fifth of the screen.
    const update = () => {
      const line = window.innerHeight * 0.2;
      let last: string | null = null;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line) last = el.id;
      }
      setCurrent(last ?? elements[0].id);
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "0px 0px -80% 0px",
    });
    for (const el of elements) observer.observe(el);
    update();
    return () => observer.disconnect();
  }, [ids]);

  return current;
}

function Entries({
  headings,
  current,
}: {
  headings: DocumentHeading[];
  current: string | null;
}) {
  return (
    <ol className="flex flex-col gap-1.5 font-sans text-sm">
      {headings.map((heading) => (
        <li key={heading.id} className={INDENT[heading.level]}>
          <a
            href={`#${heading.id}`}
            aria-current={heading.id === current ? "location" : undefined}
            className={cn(
              "block border-l-2 pl-2 leading-snug text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-solid",
              heading.id === current
                ? "border-foreground font-medium text-foreground"
                : "border-transparent",
            )}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Document outline: sticky in the reader's left column on wide screens, collapsed above the paper otherwise. */
export function TableOfContents({
  headings,
  variant,
}: {
  headings: DocumentHeading[];
  variant: "aside" | "inline";
}) {
  const t = useTranslations("reader");
  const [ids] = useState(() => headings.map((h) => h.id));
  const current = useCurrentHeading(variant === "aside" ? ids : []);

  if (headings.length < 2) return null;

  const title = (
    <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
      {t("contents")}
    </span>
  );

  if (variant === "inline") {
    return (
      <details className="mb-4 border border-border px-3 py-2 lg:hidden">
        <summary className="cursor-pointer">{title}</summary>
        <nav aria-label={t("contents")} className="mt-3">
          <Entries headings={headings} current={null} />
        </nav>
      </details>
    );
  }

  return (
    <nav
      aria-label={t("contents")}
      className="sticky top-24 ml-auto flex max-h-[calc(100vh-8rem)] max-w-64 flex-col gap-3 overflow-y-auto pr-2"
    >
      {title}
      <Entries headings={headings} current={current} />
    </nav>
  );
}
