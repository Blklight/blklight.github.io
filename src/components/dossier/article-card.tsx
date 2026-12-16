import { useTranslations } from "next-intl";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import type { TrailSheet } from "@/features/dossier/trail-adapter";
import type { Stamp } from "@/features/dossier/types";
import { BlklightPaper } from "./blklight-paper";
import { DossierStamp } from "./dossier-stamp";

/** Shared with the reading view so the first page and the open document line up. */
export const DOC_TITLE =
  "w-full text-3xl md:text-4xl font-bold tracking-tight mb-3";
export const DOC_ABSTRACT = "text-xl mb-6 text-muted-foreground";
export const DOC_META =
  "mb-3 font-mono text-[0.68rem] uppercase tracking-widest text-muted-foreground";

/** First page of the document, truncated: letterhead, title, outline, footer. No body. */
export function ArticleCard({
  titleId,
  sheet,
  index,
  sectionTitle,
  author,
  read,
  stamp,
  onOpen,
  onPrefetch,
}: {
  titleId: string;
  sheet: TrailSheet;
  index: number;
  sectionTitle?: string;
  author: LetterheadTextContext["author"];
  read: boolean;
  stamp?: Stamp;
  onOpen: () => void;
  onPrefetch: () => void;
}) {
  const t = useTranslations("trail");
  const { article, intro } = sheet;
  const doc = t("doc", { number: String(index + 1).padStart(2, "0") });
  return (
    <BlklightPaper
      context={{ author, typeLabel: article.typeLabel ?? "" }}
      className="h-full"
      contentClassName="p-8 md:p-10"
    >
      <div className="flex min-h-0 flex-1 flex-col px-2">
        <p className={DOC_META}>
          {doc}
          {sectionTitle && ` · ${sectionTitle}`}
          {article.readingTime !== undefined &&
            ` · ${t("minutes", { minutes: article.readingTime })}`}
        </p>
        <h3 id={titleId} className={DOC_TITLE}>
          <button
            type="button"
            onClick={onOpen}
            onPointerEnter={onPrefetch}
            onFocus={onPrefetch}
            className="text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {article.title}
          </button>
        </h3>
        <div className="-mr-3 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-3 [scrollbar-color:color-mix(in_oklab,currentColor_30%,transparent)_transparent] [scrollbar-width:thin]">
          {intro && (
            <p className="mb-5 text-base leading-snug text-muted-foreground">
              {intro}
            </p>
          )}
          <div className="mb-6 h-px bg-foreground/20" />
          <p className="mb-2 font-mono text-[0.68rem] uppercase tracking-widest text-muted-foreground">
            {t("inThisDocument")}
          </p>
          <ol className="space-y-1.5 font-mono text-sm">
            {article.headings
              .filter((h) => h.level === 2)
              .map((h, i) => (
                <li
                  key={h.id}
                  className="flex gap-3 border-b border-dashed border-foreground/15 pb-1.5"
                >
                  <span className="text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {h.text}
                </li>
              ))}
          </ol>
        </div>

        {(stamp || read) && (
          <div className="flex items-end justify-end gap-3 pt-4">
            {stamp && <DossierStamp stamp={stamp} foot={doc} />}
            {read && (
              <DossierStamp
                stamp={{ label: t("read"), tone: "neutral" }}
                foot={doc}
                rotate={4}
              />
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onOpen}
          onPointerEnter={onPrefetch}
          onFocus={onPrefetch}
          className="mt-4 flex w-full items-center justify-between bg-foreground px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-background [clip-path:polygon(0.6rem_0,100%_0,100%_calc(100%-0.6rem),calc(100%-0.6rem)_100%,0_100%,0_0.6rem)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t("openDocument")}
          <span aria-hidden>→</span>
        </button>
      </div>
    </BlklightPaper>
  );
}
