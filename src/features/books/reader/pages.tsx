"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { BookCover } from "@/components/binding/book-cover";
import { CoverPart } from "@/components/binding/cover/cover-part";
import { normalizeCoverStyle } from "@/components/binding/cover/style";
import { useCategoryName } from "@/features/documents/use-category-name";
import { cn } from "@/lib/utils";
import { type BookFull, type BookSection, sectionTitle } from "../api";
import { BookDates } from "../book-dates";
import { GAP, PAGE_RATIO, type PageBox } from "./paging";

/** Front and back matter set on their own, without a running head. */
export const BARE: BookSection["kind"][] = ["dedication", "epigraph"];

/** COVER_W of the shelf: the cover is drawn at this width and scaled to the page. */
const COVER_W = 630;

/** A section's whole text in columns one text area wide; a page shows one column of it. */
export function SectionFlow({
  section,
  n,
  html,
  end,
  box,
}: {
  section: BookSection;
  /** The chapter's number; 0 for any other section. */
  n: number;
  html: string;
  end: boolean;
  box: PageBox;
}) {
  const t = useTranslations("book");
  const { kind } = section;
  const bare = BARE.includes(kind);
  const title =
    sectionTitle(section) || (kind === "chapter" ? "" : t(`kinds.${kind}`));
  return (
    <div
      className="bt-flow doc-prose font-book [&_figure]:break-inside-avoid [&_h1]:break-after-avoid [&_h2]:break-after-avoid [&_h3]:break-after-avoid [&_img]:max-h-[var(--text-h)] [&_img]:break-inside-avoid [&_img]:object-contain [&_pre]:break-inside-avoid [&_pre]:whitespace-pre-wrap"
      data-kind={kind}
      style={
        {
          width: box.textW,
          height: box.textH,
          columnWidth: box.textW,
          columnGap: GAP,
          columnFill: "auto",
          fontSize: box.fontSize,
          "--text-h": `${box.textH}px`,
        } as CSSProperties
      }
    >
      {!bare && (
        <header className="mb-[2em] break-inside-avoid pt-[10%] text-center">
          {kind === "chapter" && (
            <p className="text-center font-mono text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
              {t("chapter", { n })}
            </p>
          )}
          <h2 className="mt-2 text-[1.7em] font-bold leading-tight text-balance">
            {title}
          </h2>
          <hr className="mx-auto mt-[0.9em] w-[5.5em] border-foreground/80" />
        </header>
      )}
      {kind === "chapter" && section.introText && (
        <p className="italic text-muted-foreground">{section.introText}</p>
      )}
      <div
        className={cn(bare && "bt-bare")}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: rendered from TipTap JSON by renderDocumentContent
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {kind === "chapter" && section.outroText && (
        <p className="mt-8 italic text-muted-foreground">{section.outroText}</p>
      )}
      {end && (
        <p className="mt-16 text-center font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground">
          {t("end")}
        </p>
      )}
    </div>
  );
}

export function CoverPage({
  book,
  box,
  openLabel,
  onOpen,
}: {
  book: BookFull;
  box: PageBox;
  openLabel: string;
  onOpen: () => void;
}) {
  const categoryName = useCategoryName();
  const scale = box.pageW / COVER_W;
  return (
    <div
      className="absolute top-0 left-0 origin-top-left"
      style={{
        width: COVER_W,
        height: COVER_W / PAGE_RATIO,
        transform: `scale(${scale})`,
      }}
    >
      <BookCover
        cover={{
          title: book.title,
          author: book.author.displayName || book.author.username,
          imageUrl: book.coverImageUrl,
          eyebrow: book.category ? categoryName(book.category) : undefined,
          style: book.coverStyle,
        }}
        openLabel={openLabel}
        onOpen={onOpen}
      />
    </div>
  );
}

export function BackPage({ book, box }: { book: BookFull; box: PageBox }) {
  return (
    <div
      className="absolute top-0 left-0 origin-top-left"
      style={{
        width: COVER_W,
        height: COVER_W / PAGE_RATIO,
        transform: `scale(${box.pageW / COVER_W})`,
      }}
    >
      <CoverPart
        part="back"
        data={{
          title: book.title,
          author: book.author.displayName || book.author.username,
          imageUrl: book.coverImageUrl,
          blurb: book.description,
        }}
        style={normalizeCoverStyle(book.coverStyle, !!book.coverImageUrl)}
      />
    </div>
  );
}

/** The contents in columns one text area wide, like a chapter, so a long book's contents run over several pages. */
export function TocFlow({
  book,
  box,
  sections,
  chapterNo,
  starts,
  read,
  continuePage,
  onGo,
}: {
  book: BookFull;
  box: PageBox;
  sections: BookSection[];
  chapterNo: number[];
  starts: number[];
  read: Set<string>;
  continuePage: number | null;
  onGo: (page: number) => void;
}) {
  const t = useTranslations("book");
  return (
    <div
      style={{
        width: box.textW,
        height: box.textH,
        columnWidth: box.textW,
        columnGap: GAP,
        columnFill: "auto",
        fontSize: box.fontSize,
      }}
    >
      <header className="break-inside-avoid">
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
          {t("contents")}
        </p>
        <h2 className="mt-3 font-book text-[1.7em] font-semibold leading-tight tracking-tight text-balance hyphens-auto break-words">
          {book.title}
        </h2>
        <p className="mt-1 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
          {book.author.displayName || book.author.username}
        </p>
        <BookDates
          book={book}
          className="mt-2 font-mono text-[0.6rem] text-muted-foreground"
        />
        {continuePage !== null && (
          <button
            type="button"
            onClick={() => onGo(continuePage)}
            className="mt-4 font-mono text-[0.65rem] uppercase tracking-widest underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
          >
            {t("continue", { page: continuePage + 1 })}
          </button>
        )}
      </header>
      <ol className="mt-[2.5em]">
        {sections.map((section, i) =>
          section.kind === "toc" ? null : (
            <li key={section.id} className="break-inside-avoid">
              <button
                type="button"
                onClick={() => onGo(starts[i])}
                className="flex w-full items-baseline gap-3 border-b border-foreground/15 py-[0.45em] text-left font-book hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <span className="w-6 shrink-0 font-mono text-[0.65em] tabular-nums text-muted-foreground">
                  {chapterNo[i] ? String(chapterNo[i]).padStart(2, "0") : ""}
                </span>
                <span
                  className={cn("min-w-0 flex-1", !chapterNo[i] && "italic")}
                >
                  {sectionTitle(section) || t(`kinds.${section.kind}`)}
                </span>
                {read.has(section.id) && (
                  <Check
                    className="size-[0.8em] shrink-0 self-center"
                    aria-label={t("read")}
                  />
                )}
                <span className="shrink-0 font-mono text-[0.65em] tabular-nums text-muted-foreground">
                  {starts[i] + 1}
                </span>
              </button>
            </li>
          ),
        )}
      </ol>
    </div>
  );
}
