import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { contentWordCount } from "@/features/documents/document-read";
import { readingMinutes } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

const DAY_MS = 24 * 60 * 60 * 1000;

const chip =
  "border border-border px-2 py-0.5 transition-colors hover:border-foreground focus-visible:outline-solid";

/** Platform context above the author's paper: type, time, dates, category and tags. */
export async function ReadingContext({ document }: { document: DocumentFull }) {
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

  return (
    <div className="mb-4 flex flex-col gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link
          href={`/feed?type=${typeKey(document.typeName)}`}
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 focus-visible:outline-solid",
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

      {(document.category || document.tags.length > 0) && (
        <ul
          aria-label={t("topics")}
          className="flex flex-wrap items-center gap-1.5"
        >
          {document.category && (
            <li>
              <Link
                href={`/feed?category=${encodeURIComponent(document.category.slug)}`}
                className={cn(chip, "text-foreground")}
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
      )}
    </div>
  );
}
