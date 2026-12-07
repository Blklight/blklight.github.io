export type PageMode = "single" | "spread";

/** Width over height of a book page. */
/** The shelf cover's proportion (630×808), so the open book is the book on the shelf. */
export const PAGE_RATIO = 630 / 808;
/** The tallest a single page gets on a narrow screen. */
const MIN_RATIO = 1 / 2;
/** Space between text columns; the browser breaks the chapter into columns one page wide. */
export const GAP = 48;
/** Room kept around the book inside the stage. */
const STAGE_PAD = 24;

export interface Room {
  width: number;
  height: number;
}

export interface PageBox {
  mode: PageMode;
  pageW: number;
  pageH: number;
  textW: number;
  textH: number;
  padX: number;
  padTop: number;
  padBottom: number;
  fontSize: number;
}

/** A wide landscape stage opens the book on a spread; a tall or narrow one, a page at a time. */
export function autoMode(room: Room): PageMode {
  return room.width >= 768 && room.width > room.height * 1.1
    ? "spread"
    : "single";
}

/** The biggest page that fits the stage (two side by side on a spread), and its text area. */
/** `textScale` is the reader's own type size, on top of the size the page suits. */
export function pageBox(room: Room, mode: PageMode, textScale = 1): PageBox {
  const across = mode === "spread" ? 2 : 1;
  const availW = Math.max(0, room.width - 2 * STAGE_PAD);
  const availH = Math.max(0, room.height - 2 * STAGE_PAD);
  // A page at a time on a tall phone, the page grows taller (down to 1:2) instead of leaving the height empty.
  const ratio =
    mode === "single" && availH > 0
      ? Math.min(PAGE_RATIO, Math.max(MIN_RATIO, availW / availH))
      : PAGE_RATIO;
  const pageH = Math.floor(Math.min(availH, availW / (across * ratio)));
  const pageW = Math.floor(pageH * ratio);
  const padX = Math.round(Math.max(20, pageW * 0.085));
  const padTop = Math.round(Math.max(28, pageH * 0.08));
  const padBottom = Math.round(Math.max(28, pageH * 0.08));
  return {
    mode,
    pageW,
    pageH,
    textW: Math.max(0, pageW - 2 * padX),
    textH: Math.max(0, pageH - padTop - padBottom),
    padX,
    padTop,
    padBottom,
    fontSize:
      Math.round(Math.min(20, Math.max(17, pageW / 30)) * textScale * 10) / 10,
  };
}

/** How many pages a chapter laid out in columns `textW` wide fills. */
export function pageCount(scrollWidth: number, textW: number): number {
  if (textW <= 0) return 1;
  return Math.max(1, Math.ceil((scrollWidth + GAP) / (textW + GAP) - 0.01));
}

export type BookPage =
  | { kind: "cover" }
  | { kind: "back" }
  | { kind: "section"; section: number; page: number; pages: number };

/** The cover, every section's pages in order, then the back cover; `starts` is each section's first page. */
export function bookPages(counts: number[]): {
  pages: BookPage[];
  starts: number[];
} {
  const pages: BookPage[] = [{ kind: "cover" }];
  const starts: number[] = [];
  counts.forEach((n, section) => {
    starts.push(pages.length);
    for (let page = 0; page < n; page++)
      pages.push({ kind: "section", section, page, pages: n });
  });
  pages.push({ kind: "back" });
  return { pages, starts };
}

/**
 * Turns: k leaves are turned. On a spread, leaf s carries page 2s on its
 * front and 2s+1 on its back, so turn k shows pages 2k−1 (left) and 2k
 * (right); closed (k = 0) shows only the cover. A page at a time, leaf k is page k.
 */
export const leavesFor = (mode: PageMode, n: number) =>
  mode === "spread" ? Math.ceil(n / 2) : n;

export const lastTurn = (mode: PageMode, n: number) =>
  Math.max(0, mode === "spread" ? Math.ceil((n - 1) / 2) : n - 1);

export function pagesAt(mode: PageMode, k: number, n: number): number[] {
  const all = mode === "spread" ? [2 * k - 1, 2 * k] : [k];
  return all.filter((p) => p >= 0 && p < n);
}

export const turnFor = (mode: PageMode, page: number) =>
  mode === "spread" ? Math.ceil(page / 2) : page;

/** Where a section's page starts, as a share of the section (0 at its first page). */
export const fractionOf = (page: number, pages: number) =>
  pages > 0 ? page / pages : 0;

/** The page holding the text at a share of the section, so a reflow keeps the reader on the same words. */
export function pageAt(fraction: number, pages: number): number {
  return Math.min(pages - 1, Math.max(0, Math.floor(fraction * pages + 1e-6)));
}
