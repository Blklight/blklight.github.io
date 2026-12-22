import Link from "next/link";
import { type Messages, useFormatter, useTranslations } from "next-intl";
import type { PaperColors } from "@/components/document/types";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { contentWordCount } from "@/features/documents/document-read";
import { readingMinutes } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

const DAY_MS = 24 * 60 * 60 * 1000;

const badge =
  "inline-block px-2 py-0.5 no-underline transition-opacity hover:opacity-80 focus-visible:outline-solid";

const mono = "font-mono text-xs uppercase tracking-wider";

/** Muted ink: the paper's own when it has colors, the theme's otherwise. */
const muted = (paper: PaperColors | null) =>
  paper
    ? { className: "", style: { color: paper.muted } }
    : { className: "text-muted-foreground", style: undefined };

/** Kicker over the title, inside the paper: type, reading time, dates. */
export function ReadingMeta({
  document,
  paper,
}: {
  document: DocumentFull;
  paper: PaperColors | null;
}) {
  const t = useTranslations("reader");
  const tk = useTranslations("kinds");
  const format = useFormatter();
  const theme = typeTheme(document.typeName);
  const published = new Date(document.publishedAt);
  const updated = new Date(document.updatedAt);
  const showUpdated = updated.getTime() - published.getTime() > DAY_MS;
  const date = (value: Date) =>
    format.dateTime(value, { dateStyle: "medium", timeZone: "UTC" });
  const ink = muted(paper);

  return (
    <div
      className={cn(
        "mb-3 flex flex-wrap items-center gap-x-3 gap-y-1",
        mono,
        ink.className,
      )}
      style={ink.style}
    >
      <Link
        href={`/feed?type=${typeKey(document.typeName)}`}
        className={cn(
          "px-2 py-0.5 no-underline focus-visible:outline-solid",
          theme.solid,
        )}
      >
        {tk(`${typeKey(document.typeName)}.label`)}
      </Link>
      <span>
        {t("readingTime", {
          minutes: readingMinutes(contentWordCount(document.content)),
        })}
      </span>
      <span aria-hidden className="max-sm:hidden">
        ·
      </span>
      <span>
        {t("published")}{" "}
        <time dateTime={document.publishedAt}>{date(published)}</time>
      </span>
      {showUpdated && (
        <>
          <span aria-hidden className="max-sm:hidden">
            ·
          </span>
          <span>
            {t("updated")}{" "}
            <time dateTime={document.updatedAt}>{date(updated)}</time>
          </span>
        </>
      )}
    </div>
  );
}

/** Category and tags at the end of the text, before the signature. */
export function ReadingTopics({
  document,
  paper,
}: {
  document: DocumentFull;
  paper: PaperColors | null;
}) {
  const t = useTranslations("reader");
  const tc = useTranslations("categories");
  if (!document.category && document.tags.length === 0) return null;
  const ink = muted(paper);

  return (
    <div className="mt-12 flex flex-col gap-2">
      <p className={cn(mono, ink.className)} style={ink.style}>
        {t("topics")}
      </p>
      <ul
        aria-label={t("topics")}
        className={cn("flex flex-wrap items-center gap-1.5", mono)}
      >
        {document.category && (
          <li>
            <Link
              href={`/feed?category=${encodeURIComponent(document.category.slug)}`}
              className={cn(badge, !paper && "bg-foreground text-background")}
              style={
                paper ? { background: paper.text, color: paper.bg } : undefined
              }
            >
              {tc.has(document.category.slug as keyof Messages["categories"])
                ? tc(document.category.slug as keyof Messages["categories"])
                : document.category.name}
            </Link>
          </li>
        )}
        {document.tags.map((tag) => (
          <li key={tag.id}>
            <Link
              href={`/feed?tag=${encodeURIComponent(tag.slug)}`}
              className={cn(
                badge,
                "normal-case",
                !paper && "bg-foreground/10 text-foreground",
              )}
              style={
                paper
                  ? {
                      background: `color-mix(in oklab, ${paper.text} 12%, transparent)`,
                      color: paper.text,
                    }
                  : undefined
              }
            >
              #{tag.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
