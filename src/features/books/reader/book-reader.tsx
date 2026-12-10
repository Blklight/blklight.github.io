"use client";

import { useQueries } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BookCover } from "@/components/binding/book-cover";
import { CoverPart } from "@/components/binding/cover/cover-part";
import { normalizeCoverStyle } from "@/components/binding/cover/style";
import { renderDocumentContent } from "@/features/documents/document-read";
import { useCategoryName } from "@/features/documents/use-category-name";
import { getDocumentHtml } from "@/features/dossier/api";
import { cn } from "@/lib/utils";
import {
  type BookFull,
  type BookSection,
  markChapterRead,
  sectionTitle,
} from "../api";
import { BookDates } from "../book-dates";
import { crimsonPro } from "./fonts";
import { PageTurner } from "./page-turner";
import {
  autoMode,
  type BookPage,
  bookPages,
  fractionOf,
  GAP,
  lastTurn,
  PAGE_RATIO,
  type PageBox,
  type PageMode,
  pageAt,
  pageBox,
  pageCount,
  pagesAt,
  turnFor,
} from "./paging";

interface Place {
  chapterId: string;
  fraction: number;
}

type ModePref = "auto" | PageMode;

const placeKey = (bookId: string) => `book-place:${bookId}`;
const MODE_KEY = "book-mode";
const TEXT_KEY = "book-text";
const TEXT_SCALES = [0.9, 1, 1.15, 1.3, 1.5, 1.75];

function readPlace(bookId: string): Place | null {
  try {
    const raw = localStorage.getItem(placeKey(bookId));
    return raw ? (JSON.parse(raw) as Place) : null;
  } catch {
    return null;
  }
}

function readTextScale(): number {
  try {
    const value = Number(localStorage.getItem(TEXT_KEY));
    return TEXT_SCALES.includes(value) ? value : 1;
  } catch {
    return 1;
  }
}

function readModePref(): ModePref {
  try {
    const value = localStorage.getItem(MODE_KEY);
    return value === "single" || value === "spread" ? value : "auto";
  } catch {
    return "auto";
  }
}

/** A chapter that reads a published document fetches its text; other sections carry their own. */
const linkedBody = (section: BookSection) => {
  const doc = section.document;
  return {
    queryKey: ["chapter-html", doc?.author.username, doc?.slug] as const,
    queryFn: () => (doc ? getDocumentHtml(doc.author.username, doc.slug) : ""),
    enabled: !!doc,
    staleTime: Number.POSITIVE_INFINITY,
  };
};

/** Front and back matter set on their own, without a running head. */
const BARE: BookSection["kind"][] = ["dedication", "epigraph"];

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const pad = (n: number, total: number) =>
  String(n).padStart(String(total).length, "0");

/** COVER_W of the shelf: the cover is drawn at this width and scaled to the page. */
const COVER_W = 630;

/**
 * A book read as a book: the cover, then its sections in the author's order
 * (dedication, contents, chapters, acknowledgements…), each from a new page. Each chapter is laid out by the
 * browser in CSS columns exactly one text area wide, so a page is a window
 * on one column and nothing ever runs past the screen. A spread on wide
 * landscape screens, a page at a time otherwise (the reader can switch);
 * resizing repaginates and keeps the reader on the same words.
 */
export function BookReader({
  book,
  signedIn,
  preview = false,
}: {
  book: BookFull;
  signedIn: boolean;
  /** The author's look at a draft: back to the desk, no reading place kept. */
  preview?: boolean;
}) {
  const t = useTranslations("book");
  const sections = useMemo(
    () => [...book.chapters].sort((a, b) => a.position - b.position),
    [book.chapters],
  );
  const linked = useQueries({ queries: sections.map(linkedBody) });
  const own = useMemo(
    () => sections.map((s) => renderDocumentContent(s.content)),
    [sections],
  );
  const htmls = sections.map((s, i) => (s.document ? linked[i].data : own[i]));
  const loaded = htmls.every((h) => h !== undefined);
  const failed = linked.some((b) => b.isError);
  /** "Capítulo N" for chapters only. */
  const chapterNo = useMemo(() => {
    let n = 0;
    return sections.map((s) => (s.kind === "chapter" ? ++n : 0));
  }, [sections]);
  const lastChapter = chapterNo.lastIndexOf(Math.max(0, ...chapterNo));
  const tocAt = sections.findIndex((s) => s.kind === "toc");

  const stageRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [pref, setPref] = useState<ModePref>("auto");
  const [textScale, setTextScale] = useState(1);
  useEffect(() => {
    setPref(readModePref());
    setTextScale(readTextScale());
  }, []);
  // A spread chosen on a wide screen doesn't follow the reader to a phone.
  const narrow = room.width > 0 && room.width < 640;
  const mode: PageMode =
    pref === "auto" || (pref === "spread" && narrow) ? autoMode(room) : pref;
  const box = pageBox(room, mode, textScale);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () =>
      setRoom((r) =>
        r.width === stage.clientWidth && r.height === stage.clientHeight
          ? r
          : { width: stage.clientWidth, height: stage.clientHeight },
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const measurers = useRef<(HTMLDivElement | null)[]>([]);
  const [counts, setCounts] = useState<number[] | null>(null);
  const measure = useCallback(() => {
    if (!loaded || box.textW <= 0) return;
    const next = sections.map((_, i) =>
      pageCount(measurers.current[i]?.scrollWidth ?? 0, box.textW),
    );
    setCounts((c) => (c && c.join() === next.join() ? c : next));
  }, [loaded, box.textW, sections]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the hidden chapters relayout when the text area's height or type size changes
  useLayoutEffect(() => {
    measure();
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => {
      live = false;
    };
  }, [measure, box.textH, box.fontSize]);

  const ready = counts !== null && counts.length === sections.length;
  const { pages, starts } = bookPages(ready ? counts : sections.map(() => 1));
  const n = pages.length;
  const [turn, setTurn] = useState(0);
  const [saved, setSaved] = useState<Place | null>(null);
  useEffect(
    () => setSaved(preview ? null : readPlace(book.id)),
    [book.id, preview],
  );

  /** What the reader is looking at, kept across repaginations. */
  const anchor = useRef<BookPage>({ kind: "cover" });
  const layoutKey = `${mode}|${textScale}|${ready ? counts.join(",") : ""}`;
  const [seenLayout, setSeenLayout] = useState(layoutKey);
  if (layoutKey !== seenLayout) {
    setSeenLayout(layoutKey);
    const a = anchor.current;
    const target =
      a.kind === "cover"
        ? 0
        : a.kind === "back"
          ? n - 1
          : !ready
            ? 1
            : starts[a.section] +
              pageAt(fractionOf(a.page, a.pages), counts[a.section]);
    setTurn(turnFor(mode, target));
  }

  const visible = pagesAt(mode, turn, n);
  const [read, setRead] = useState(
    () => new Set(sections.filter((c) => c.progress?.isRead).map((c) => c.id)),
  );

  useEffect(() => {
    const seen = visible.map((p) => pages[p]);
    anchor.current = seen.find(
      (p) => p.kind === "section" && sections[p.section].kind !== "toc",
    ) ??
      seen[0] ?? { kind: "cover" };
    if (!ready || preview) return;
    const a = anchor.current;
    if (a.kind === "section") {
      const place = {
        chapterId: sections[a.section].id,
        fraction: fractionOf(a.page, a.pages),
      };
      try {
        localStorage.setItem(placeKey(book.id), JSON.stringify(place));
      } catch {}
    }
    for (const p of seen) {
      if (p.kind !== "section" || p.page !== p.pages - 1) continue;
      if (sections[p.section].kind !== "chapter") continue;
      const id = sections[p.section].id;
      if (!signedIn || read.has(id)) continue;
      setRead((r) => new Set(r).add(id));
      markChapterRead(book.id, id).catch(() => {});
    }
  });

  const last = lastTurn(mode, n);
  const go = useCallback(
    (to: number) => {
      if (ready) setTurn(Math.min(last, Math.max(0, to)));
    },
    [ready, last],
  );
  const toPage = (page: number) => go(turnFor(mode, page));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        isEditable(e.target)
      )
        return;
      const moves: Record<string, number> = {
        ArrowRight: turn + 1,
        PageDown: turn + 1,
        " ": e.shiftKey ? turn - 1 : turn + 1,
        ArrowLeft: turn - 1,
        PageUp: turn - 1,
        Home: 0,
        End: last,
      };
      if (!(e.key in moves)) return;
      e.preventDefault();
      go(moves[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn, last, go]);

  const setMode = (next: PageMode) => {
    setPref(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {}
  };

  const scaleAt = TEXT_SCALES.indexOf(textScale);
  const changeText = (step: number) => {
    const next = TEXT_SCALES[scaleAt + step];
    if (next === undefined) return;
    setTextScale(next);
    try {
      localStorage.setItem(TEXT_KEY, String(next));
    } catch {}
  };

  const savedPage = (() => {
    if (!ready || !saved) return null;
    const c = sections.findIndex((ch) => ch.id === saved.chapterId);
    return c < 0 ? null : starts[c] + pageAt(saved.fraction, counts[c]);
  })();

  const renderPage = (page: number) => {
    const p = pages[page];
    const left = mode === "spread" && page % 2 === 1;
    if (p.kind === "cover")
      return (
        <CoverPage
          book={book}
          box={box}
          openLabel={ready ? t("open") : t("preparing")}
          onOpen={() => toPage(1)}
        />
      );
    if (p.kind === "back") return <BackPage book={book} box={box} />;
    const section = sections[p.section];
    const toc = section.kind === "toc";
    return (
      <div className="absolute inset-0">
        {p.page > 0 && !toc && !BARE.includes(section.kind) && (
          <p
            className={cn(
              "absolute inset-x-0 truncate px-[inherit] text-center font-mono text-[0.6rem] uppercase tracking-[0.25em] text-muted-foreground",
            )}
            style={{
              top: box.padTop * 0.35,
              paddingInline: box.padX,
            }}
          >
            {left ? book.title : sectionTitle(section) || book.title}
          </p>
        )}
        <div
          className="absolute overflow-hidden"
          style={{
            left: box.padX,
            top: box.padTop,
            width: box.textW,
            height: box.textH,
          }}
        >
          <div
            style={{
              transform: `translateX(${-p.page * (box.textW + GAP)}px)`,
            }}
          >
            {toc ? (
              <TocFlow
                book={book}
                box={box}
                sections={sections}
                chapterNo={chapterNo}
                starts={starts}
                read={read}
                continuePage={savedPage}
                onGo={toPage}
              />
            ) : (
              <SectionFlow
                section={section}
                n={chapterNo[p.section]}
                html={htmls[p.section] ?? ""}
                end={p.section === lastChapter}
                box={box}
              />
            )}
          </div>
        </div>
        <p
          className="absolute inset-x-0 text-center font-mono text-xs tabular-nums text-muted-foreground"
          style={{ bottom: box.padBottom * 0.35 }}
        >
          {page + 1}
        </p>
      </div>
    );
  };

  const counter = visible.length
    ? `${visible.map((p) => pad(p + 1, n)).join("–")} / ${pad(n, n)}`
    : "";
  const control =
    "inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

  return (
    <div
      className={cn(
        "flex h-[calc(100dvh-4.125rem)] flex-col bg-background",
        crimsonPro.variable,
      )}
      data-face={book.face}
    >
      <header className="flex items-center gap-4 border-b border-foreground/15 px-4 py-2 md:px-8">
        <Link
          href={
            preview ? `/edit/book/${book.id}` : `/${book.author.username}/books`
          }
          className={control}
        >
          {t(preview ? "backToDesk" : "shelf")}
        </Link>
        {preview && (
          <span className="border border-foreground px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.25em]">
            {t("preview")}
          </span>
        )}
        <h1 className="min-w-0 flex-1 truncate text-center font-book text-lg max-sm:sr-only">
          {book.title}
        </h1>
        <nav
          className="ml-auto flex items-center gap-4"
          aria-label={t("bookNav")}
        >
          <button type="button" className={control} onClick={() => go(0)}>
            {t("cover")}
          </button>
          <button
            type="button"
            className={control}
            disabled={!ready || tocAt < 0}
            onClick={() => toPage(starts[tocAt])}
          >
            {t("contents")}
          </button>
          <span className="flex items-center gap-2">
            <button
              type="button"
              className={control}
              disabled={scaleAt <= 0}
              aria-label={t("smallerText")}
              onClick={() => changeText(-1)}
            >
              A−
            </button>
            <button
              type="button"
              className={cn(control, "text-sm")}
              disabled={scaleAt >= TEXT_SCALES.length - 1}
              aria-label={t("largerText")}
              onClick={() => changeText(1)}
            >
              A+
            </button>
          </span>
          <button
            type="button"
            className={cn(control, narrow && "hidden")}
            onClick={() => setMode(mode === "spread" ? "single" : "spread")}
          >
            {t(mode === "spread" ? "onePage" : "twoPages")}
          </button>
        </nav>
      </header>

      <div
        ref={stageRef}
        className="bt-stage grid min-h-0 flex-1 place-items-center"
      >
        {failed ? (
          <p role="alert" className="relative text-muted-foreground">
            {t("chapterError")}
          </p>
        ) : (
          box.pageW > 0 && (
            <PageTurner
              mode={mode}
              count={n}
              turn={turn}
              onTurn={go}
              pageW={box.pageW}
              pageH={box.pageH}
              renderPage={renderPage}
              isCover={(page) => pages[page]?.kind === "cover"}
            />
          )
        )}
        {/* Hidden copies of each chapter, laid out to count their pages. */}
        <div
          aria-hidden
          inert
          className="pointer-events-none invisible absolute top-0 left-[-99999px]"
          onLoadCapture={measure}
        >
          {loaded &&
            box.textW > 0 &&
            sections.map((section, i) => (
              <div
                key={section.id}
                ref={(el) => {
                  measurers.current[i] = el;
                }}
                style={{ width: box.textW, height: box.textH }}
              >
                {section.kind === "toc" ? (
                  <TocFlow
                    book={book}
                    box={box}
                    sections={sections}
                    chapterNo={chapterNo}
                    starts={starts}
                    read={read}
                    continuePage={savedPage}
                    onGo={() => {}}
                  />
                ) : (
                  <SectionFlow
                    section={section}
                    n={chapterNo[i]}
                    html={htmls[i] ?? ""}
                    end={i === lastChapter}
                    box={box}
                  />
                )}
              </div>
            ))}
        </div>
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-foreground/15 px-4 py-2 md:px-8">
        <button
          type="button"
          className={control}
          disabled={turn <= 0}
          onClick={() => go(turn - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
          <span className="max-sm:sr-only">{t("previous")}</span>
        </button>
        <p
          aria-live="polite"
          className="font-mono text-xs tabular-nums text-muted-foreground"
        >
          {counter}
        </p>
        <button
          type="button"
          className={control}
          disabled={!ready || turn >= last}
          onClick={() => go(turn + 1)}
        >
          <span className="max-sm:sr-only">{t("next")}</span>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </footer>
    </div>
  );
}

/** A section's whole text in columns one text area wide; a page shows one column of it. */
function SectionFlow({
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

function CoverPage({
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

function BackPage({ book, box }: { book: BookFull; box: PageBox }) {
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
function TocFlow({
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
