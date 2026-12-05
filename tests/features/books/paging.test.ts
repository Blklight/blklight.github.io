import { describe, expect, it } from "vitest";
import {
  autoMode,
  bookPages,
  fractionOf,
  GAP,
  lastTurn,
  leavesFor,
  PAGE_RATIO,
  pageAt,
  pageBox,
  pageCount,
  pagesAt,
  turnFor,
} from "@/features/books/reader/paging";

describe("book paging", () => {
  it("opens wide landscape stages on a spread and the rest a page at a time", () => {
    expect(autoMode({ width: 1440, height: 760 })).toBe("spread");
    expect(autoMode({ width: 390, height: 700 })).toBe("single");
    expect(autoMode({ width: 820, height: 1100 })).toBe("single");
  });

  it("fits the pages inside the stage, with the text inside the page", () => {
    for (const room of [
      { width: 1440, height: 760 },
      { width: 390, height: 700 },
      { width: 2000, height: 400 },
    ]) {
      for (const mode of ["single", "spread"] as const) {
        const box = pageBox(room, mode);
        const across = mode === "spread" ? 2 : 1;
        expect(box.pageW * across).toBeLessThanOrEqual(room.width);
        expect(box.pageH).toBeLessThanOrEqual(room.height);
        const ratio = box.pageW / box.pageH;
        if (mode === "spread") expect(ratio).toBeCloseTo(PAGE_RATIO, 1);
        else expect(ratio).toBeLessThanOrEqual(PAGE_RATIO + 0.01);
        expect(ratio).toBeGreaterThanOrEqual(0.49);
        expect(box.textW + 2 * box.padX).toBe(box.pageW);
        expect(box.textH + box.padTop + box.padBottom).toBe(box.pageH);
      }
    }
  });

  it("grows a single page taller on a phone instead of leaving the height empty", () => {
    const box = pageBox({ width: 390, height: 680 }, "single");
    expect(box.pageW).toBe(342);
    expect(box.pageH).toBeGreaterThan(600);
  });

  it("counts a chapter's pages from its laid-out columns", () => {
    const w = 300;
    const columns = (n: number) => n * (w + GAP) - GAP;
    expect(pageCount(columns(1), w)).toBe(1);
    expect(pageCount(columns(7), w)).toBe(7);
    expect(pageCount(0, w)).toBe(1);
    expect(pageCount(500, 0)).toBe(1);
  });

  it("lists cover, contents and each chapter's pages", () => {
    const { pages, starts } = bookPages([1, 3]);
    expect(pages.map((p) => p.kind)).toEqual([
      "cover",
      "toc",
      "chapter",
      "chapter",
      "chapter",
      "chapter",
    ]);
    expect(starts).toEqual([2, 3]);
    expect(pages[4]).toEqual({
      kind: "chapter",
      chapter: 1,
      page: 1,
      pages: 3,
    });
  });

  it("maps turns to pages on a spread and a page at a time", () => {
    expect(leavesFor("spread", 6)).toBe(3);
    expect(lastTurn("spread", 6)).toBe(3);
    expect(lastTurn("spread", 5)).toBe(2);
    expect(pagesAt("spread", 0, 6)).toEqual([0]);
    expect(pagesAt("spread", 1, 6)).toEqual([1, 2]);
    expect(pagesAt("spread", 3, 6)).toEqual([5]);
    expect(turnFor("spread", 1)).toBe(1);
    expect(turnFor("spread", 2)).toBe(1);
    expect(turnFor("spread", 3)).toBe(2);
    expect(leavesFor("single", 6)).toBe(6);
    expect(lastTurn("single", 6)).toBe(5);
    expect(pagesAt("single", 4, 6)).toEqual([4]);
    expect(turnFor("single", 4)).toBe(4);
  });

  it("keeps the reader on the same text when the page count changes", () => {
    expect(pageAt(fractionOf(5, 10), 20)).toBe(10);
    expect(pageAt(fractionOf(9, 10), 4)).toBe(3);
    expect(pageAt(1, 3)).toBe(2);
    expect(pageAt(0, 1)).toBe(0);
  });
});
