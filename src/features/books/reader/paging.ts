/** Space between columns, and between one spread and the next. */
export const GAP = 64;
/** Widest single column, so a line stays readable. */
const ONE_COLUMN_MAX = 720;
/** Widest two-column spread. */
const SPREAD_MAX = 1360;
/** From this width the page splits into two columns, an open book. */
const TWO_COLUMNS_FROM = 1100;

export interface PageLayout {
  width: number;
  height: number;
  columns: 1 | 2;
}

/** The page area for the room available: one column on narrow screens, a two-page spread on wide ones. */
export function layoutFor(room: { width: number; height: number }): PageLayout {
  const columns = room.width >= TWO_COLUMNS_FROM ? 2 : 1;
  const max = columns === 2 ? SPREAD_MAX : ONE_COLUMN_MAX;
  return {
    width: Math.floor(Math.min(room.width, max)),
    height: Math.floor(room.height),
    columns,
  };
}

/**
 * How many spreads the text fills. The browser lays the text out in columns
 * `width` wide per spread, `GAP` apart, so the content is
 * n·(col + GAP) − GAP wide and each spread steps width + GAP.
 */
export function spreadCount(scrollWidth: number, width: number): number {
  if (width <= 0) return 1;
  return Math.max(1, Math.ceil((scrollWidth + GAP) / (width + GAP) - 0.01));
}

/** Where a spread starts, as a share of the text (0 at the first). */
export const fractionOf = (spread: number, spreads: number) =>
  spreads > 0 ? spread / spreads : 0;

/** The spread holding the text at a share, so a reflow keeps the reader on the same words. */
export function spreadAt(fraction: number, spreads: number): number {
  return Math.min(
    spreads - 1,
    Math.max(0, Math.floor(fraction * spreads + 1e-6)),
  );
}
