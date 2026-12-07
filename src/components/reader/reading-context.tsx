import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { PaperColors } from "@/components/document/types";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { contentWordCount } from "@/features/documents/document-read";
import { readingMinutes } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

const DAY_MS = 24 * 60 * 60 * 1000;

const chip =
  "border border-current/30 px-2 py-0.5 no-underline transition-colors hover:border-current focus-visible:outline-solid";

const mono = "font-mono text-xs uppercase tracking-wider";

/** Muted ink: the paper's own when it has colors, the theme's otherwise. */
const muted = (paper: PaperColors | null) =>
  paper
    ? { className: "", style: { color: paper.muted } }
    : { className: "text-muted-foreground", style: undefined };

/** Kicker over the title, inside the paper: type, reading time, dates. */
export async function ReadingMeta({
  document,
  paper,
}: {
  document: DocumentFull;
  paper: PaperColors | null;
}) {
  const t = await getTranslations("reader");
  const tk = await getTranslations("kinds");
  const format = await getFormatter();
  const theme = typeTheme(document.typeName);
  const Icon = theme.icon;
  const published = new Date(document.publishedAt);
  const updated = new Date(document.updatedAt);
  const showUpdated = updated.getTime() - published.getTime() > DAY_MS;
  const date = (value: Date) =>
    format.dateTime(value, { dateStyle: "medium", timeZone: "UTC" });
  const ink = muted(paper);

  return (
    <div
      className={cn(
        "mb-5 flex flex-wrap items-center gap-x-3 gap-y-1",
        mono,
        ink.className,
      )}
      style={ink.style}
    >
      <Link
        href={`/feed?type=${typeKey(document.typeName)}`}
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 no-underline focus-visible:outline-solid",
          theme.solid,
        )}
      >
        <Icon aria-hidden className="size-3.5" />
        {tk(`${typeKey(document.typeName)}.label`)}
      </Link>
      <span>
        {t("readingTime", {
          minutes: readingMinutes(contentWordCount(document.content)),
        })}
      </span>
      <span aria-hidden>·</span>
      <span>
        {t("published")}{" "}
        <time dateTime={document.publishedAt}>{date(published)}</time>
      </span>
      {showUpdated && (
        <>
          <span aria-hidden>·</span>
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
export async function ReadingTopics({
  document,
  paper,
}: {
  document: DocumentFull;
  paper: PaperColors | null;
}) {
  if (!document.category && document.tags.length === 0) return null;
  const t = await getTranslations("reader");
  const ink = muted(paper);

  return (
    <div className="mt-12 flex flex-col gap-2">
      <p className={cn(mono, ink.className)} style={ink.style}>
        {t("topics")}
      </p>
      <ul
        aria-label={t("topics")}
        className={cn("flex flex-wrap items-center gap-1.5", mono)}
        style={paper ? { color: paper.text } : undefined}
      >
        {document.category && (
          <li>
            <Link
              href={`/feed?category=${encodeURIComponent(document.category.slug)}`}
              className={chip}
            >
              {document.category.name}
            </Link>
          </li>
        )}
        {document.tags.map((tag) => (
          <li key={tag.id}>
            <Link
              href={`/feed?tag=${encodeURIComponent(tag.slug)}`}
              className={cn(chip, "normal-case")}
            >
              #{tag.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
