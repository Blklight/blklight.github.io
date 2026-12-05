"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, ChevronRight, List } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getDocumentHtml } from "@/features/dossier/api";
import { cn } from "@/lib/utils";
import { type BookChapter, type BookFull, markChapterRead } from "../api";
import {
  fractionOf,
  GAP,
  layoutFor,
  type PageLayout,
  spreadAt,
  spreadCount,
} from "./paging";

interface Place {
  chapterId: string;
  fraction: number;
}

const placeKey = (bookId: string) => `book-place:${bookId}`;

function savedPlace(book: BookFull, chapters: BookChapter[]): Place {
  try {
    const raw = localStorage.getItem(placeKey(book.id));
    const place = raw ? (JSON.parse(raw) as Place) : null;
    if (place && chapters.some((c) => c.id === place.chapterId)) return place;
  } catch {}
  const last = book.progress?.lastChapterId;
  return {
    chapterId: chapters.find((c) => c.id === last)?.id ?? chapters[0].id,
    fraction: 0,
  };
}

const chapterBodyKey = (chapter: BookChapter) =>
  [
    "chapter-html",
    chapter.document.author.username,
    chapter.document.slug,
  ] as const;

const chapterBody = (chapter: BookChapter) => ({
  queryKey: chapterBodyKey(chapter),
  queryFn: () =>
    getDocumentHtml(chapter.document.author.username, chapter.document.slug),
  staleTime: Number.POSITIVE_INFINITY,
});

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/**
 * A book read as pages. The chapter's text is laid out in CSS columns sized
 * to the window (one column on narrow screens, a two-page spread on wide
 * ones) and the reader turns spread by spread; chapters follow one another.
 * Resizing reflows the text and keeps the reader on the same words. Reaching
 * a chapter's last page marks it read.
 */
export function BookReader({
  book,
  signedIn,
}: {
  book: BookFull;
  signedIn: boolean;
}) {
  const t = useTranslations("book");
  const queryClient = useQueryClient();
  const chapters = [...book.chapters].sort((a, b) => a.position - b.position);
  const [start] = useState(() => savedPlace(book, chapters));
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      chapters.findIndex((c) => c.id === start.chapterId),
    ),
  );
  const chapter = chapters[index];
  const body = useQuery(chapterBody(chapter));

  const roomRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<PageLayout>();
  const [spread, setSpread] = useState(0);
  /** 0 until the chapter is laid out. */
  const [spreads, setSpreads] = useState(0);
  /** Reflows jump; only the reader's own turns slide. */
  const [instant, setInstant] = useState(true);
  const fraction = useRef(start.fraction);
  /** Going back into the previous chapter opens it on its last page. */
  const openAtEnd = useRef(false);
  const [read, setRead] = useState(
    () => new Set(chapters.filter((c) => c.progress?.isRead).map((c) => c.id)),
  );
  const [contents, setContents] = useState(false);
  const swipe = useRef<number | null>(null);

  useEffect(() => {
    const room = roomRef.current;
    if (!room) return;
    const measure = () => {
      const next = layoutFor({
        width: room.clientWidth,
        height: room.clientHeight,
      });
      setLayout((l) =>
        l &&
        l.width === next.width &&
        l.height === next.height &&
        l.columns === next.columns
          ? l
          : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(room);
    return () => observer.disconnect();
  }, []);

  const recount = useCallback(() => {
    const content = contentRef.current;
    if (!content || !layout) return;
    const n = spreadCount(content.scrollWidth, layout.width);
    setInstant(true);
    setSpreads(n);
    setSpread(openAtEnd.current ? n - 1 : spreadAt(fraction.current, n));
    openAtEnd.current = false;
  }, [layout]);

  useLayoutEffect(() => {
    if (body.data === undefined) return;
    recount();
    let live = true;
    document.fonts?.ready.then(() => live && recount());
    return () => {
      live = false;
    };
  }, [body.data, recount]);

  const next = chapters[index + 1];
  useEffect(() => {
    if (next) queryClient.prefetchQuery(chapterBody(next));
  }, [next, queryClient]);

  useEffect(() => {
    if (!spreads) return;
    fraction.current = fractionOf(spread, spreads);
    try {
      localStorage.setItem(
        placeKey(book.id),
        JSON.stringify({ chapterId: chapter.id, fraction: fraction.current }),
      );
    } catch {}
    if (spread === spreads - 1 && signedIn && !read.has(chapter.id)) {
      setRead((r) => new Set(r).add(chapter.id));
      markChapterRead(book.id, chapter.id).catch(() => {});
    }
  }, [spread, spreads, chapter.id, book.id, signedIn, read]);

  const openChapter = useCallback((i: number, atEnd = false) => {
    openAtEnd.current = atEnd;
    fraction.current = 0;
    setSpreads(0);
    setSpread(0);
    setIndex(i);
  }, []);

  const atStart = index === 0 && spread === 0;
  const atEnd = !next && spreads > 0 && spread >= spreads - 1;

  const turn = useCallback(
    (step: 1 | -1) => {
      if (!spreads) return;
      const to = spread + step;
      if (to >= 0 && to < spreads) {
        setInstant(false);
        setSpread(to);
      } else if (step === 1 && index < chapters.length - 1) {
        openChapter(index + 1);
      } else if (step === -1 && index > 0) {
        openChapter(index - 1, true);
      }
    },
    [spread, spreads, index, chapters.length, openChapter],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        contents ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        isEditable(e.target)
      )
        return;
      const forward = ["ArrowRight", "PageDown", " "].includes(e.key);
      const back = ["ArrowLeft", "PageUp"].includes(e.key);
      if (e.key === " " && e.shiftKey) {
        e.preventDefault();
        turn(-1);
      } else if (forward || back) {
        e.preventDefault();
        turn(forward ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn, contents]);

  const onPointerDown = (e: PointerEvent) => {
    swipe.current = e.pointerType === "mouse" ? null : e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
  };

  const progress =
    (index + (spreads ? (spread + 1) / spreads : 0)) / chapters.length;
  const title = chapter.document.title;

  return (
    <div className="flex h-[calc(100dvh-4.125rem)] flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-foreground/15 px-4 py-2 md:px-8">
        <Link
          href={`/${book.author.username}/livros`}
          className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
        >
          {t("shelf")}
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-center font-serif text-lg">
          {book.title}
        </h1>
        <button
          type="button"
          onClick={() => setContents(true)}
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
        >
          <List className="size-4" aria-hidden />
          {t("contents")}
        </button>
      </header>

      <div className="relative min-h-0 flex-1 px-10 py-8 md:px-20 md:py-12">
        <div
          ref={roomRef}
          className="h-full"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          {layout && (
            <section
              aria-label={title}
              className="mx-auto h-full overflow-hidden"
              style={{ width: layout.width }}
            >
              {body.isError ? (
                <p role="alert" className="text-muted-foreground">
                  {t("chapterError")}
                </p>
              ) : body.data === undefined ? (
                <output className="font-mono text-sm text-muted-foreground">
                  {t("loadingChapter")}
                </output>
              ) : (
                <div
                  ref={contentRef}
                  onLoadCapture={recount}
                  className={cn(
                    "doc-prose font-serif",
                    "[&_figure]:break-inside-avoid [&_h1]:break-after-avoid [&_h2]:break-after-avoid [&_h3]:break-after-avoid [&_img]:max-h-[var(--page-h)] [&_img]:break-inside-avoid [&_img]:object-contain [&_pre]:break-inside-avoid [&_pre]:whitespace-pre-wrap",
                    !instant &&
                      "transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
                  )}
                  style={
                    {
                      width: layout.width,
                      height: layout.height,
                      columnCount: layout.columns,
                      columnGap: GAP,
                      columnFill: "auto",
                      transform: `translateX(${-spread * (layout.width + GAP)}px)`,
                      "--page-h": `${layout.height}px`,
                    } as React.CSSProperties
                  }
                >
                  <header className="mb-10 break-inside-avoid">
                    <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
                      {t("chapter", { n: index + 1 })}
                    </p>
                    <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-balance">
                      {title}
                    </h2>
                  </header>
                  {chapter.introText && (
                    <p className="italic text-muted-foreground">
                      {chapter.introText}
                    </p>
                  )}
                  <div
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: rendered from the document's TipTap JSON by renderDocumentContent
                    dangerouslySetInnerHTML={{ __html: body.data }}
                  />
                  {chapter.outroText && (
                    <p className="mt-8 italic text-muted-foreground">
                      {chapter.outroText}
                    </p>
                  )}
                  {!next && (
                    <p className="mt-16 text-center font-mono text-xs uppercase tracking-[0.4em] text-muted-foreground">
                      {t("end")}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
        <button
          type="button"
          aria-label={t("previous")}
          disabled={atStart}
          onClick={() => turn(-1)}
          className="absolute inset-y-0 left-0 flex w-10 items-center justify-center text-muted-foreground opacity-50 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground disabled:opacity-0 md:w-20"
        >
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t("next")}
          disabled={atEnd}
          onClick={() => turn(1)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground opacity-50 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground disabled:opacity-0 md:w-20"
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>

      <footer className="px-4 pb-3 md:px-8">
        <div className="flex items-baseline justify-between gap-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <span className="min-w-0 truncate">{title}</span>
          <span aria-live="polite" className="shrink-0 tabular-nums">
            {spreads > 0 && t("page", { page: spread + 1, total: spreads })}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={t("progress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="mt-2 h-0.5 bg-foreground/15"
        >
          <div
            className="h-full bg-foreground transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </footer>

      <Sheet open={contents} onOpenChange={setContents}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="pt-[3.5625rem]"
        >
          <SheetHeader>
            <SheetTitle className="font-serif text-2xl">
              {book.title}
            </SheetTitle>
          </SheetHeader>
          <ol className="flex flex-col overflow-y-auto px-4 pb-6">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => {
                    setContents(false);
                    if (i !== index) openChapter(i);
                  }}
                  className="flex w-full items-baseline gap-3 border-b border-foreground/10 py-3 text-left hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground aria-[current]:font-semibold"
                >
                  <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 font-serif text-lg">
                    {c.document.title}
                  </span>
                  {read.has(c.id) && (
                    <Check className="size-4 shrink-0" aria-label={t("read")} />
                  )}
                </button>
              </li>
            ))}
          </ol>
        </SheetContent>
      </Sheet>
    </div>
  );
}
