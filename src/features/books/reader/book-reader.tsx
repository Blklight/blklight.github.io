"use client";

import { useQueries } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { renderDocumentContent } from "@/features/documents/document-read";
import { getDocumentHtml } from "@/features/dossier/api";
import { cn } from "@/lib/utils";
import {
  type BookFull,
  type BookSection,
  markChapterRead,
  sectionTitle,
} from "../api";
import { crimsonPro } from "./fonts";
import { PageTurner } from "./page-turner";
import { BARE, BackPage, CoverPage, SectionFlow, TocFlow } from "./pages";
import {
  autoMode,
  type BookPage,
  bookPages,
  fractionOf,
  GAP,
  lastTurn,
  type PageMode,
  pageAt,
  pageBox,
  pageCount,
  pagesAt,
  turnFor,
} from "./paging";
import {
  type Place,
  placeKey,
  readPlace,
  TEXT_SCALES,
  useReaderPrefs,
} from "./prefs";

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

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

const pad = (n: number, total: number) =>
  String(n).padStart(String(total).length, "0");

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
  const { pref, setMode, textScale, scaleAt, changeText } = useReaderPrefs();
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
