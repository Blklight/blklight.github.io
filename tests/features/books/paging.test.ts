import { describe, expect, it } from "vitest";
import {
  fractionOf,
  GAP,
  layoutFor,
  spreadAt,
  spreadCount,
} from "@/features/books/reader/paging";

describe("book paging", () => {
  it("uses one capped column on narrow screens and a spread on wide ones", () => {
    expect(layoutFor({ width: 390, height: 700 })).toEqual({
      width: 390,
      height: 700,
      columns: 1,
    });
    expect(layoutFor({ width: 1000, height: 700 }).width).toBe(720);
    expect(layoutFor({ width: 1600, height: 700 })).toMatchObject({
      width: 1360,
      columns: 2,
    });
  });

  it("counts spreads from the laid-out width", () => {
    const width = 700;
    const col = (width - GAP) / 2;
    const columns = (n: number) => n * (col + GAP) - GAP;
    expect(spreadCount(columns(1), width)).toBe(1);
    expect(spreadCount(columns(2), width)).toBe(1);
    expect(spreadCount(columns(3), width)).toBe(2);
    expect(spreadCount(columns(4), width)).toBe(2);
    expect(spreadCount(0, width)).toBe(1);
    expect(spreadCount(width * 5 + GAP * 4, width)).toBe(5);
  });

  it("keeps the reader on the same text when the page count changes", () => {
    expect(spreadAt(fractionOf(5, 10), 20)).toBe(10);
    expect(spreadAt(fractionOf(9, 10), 4)).toBe(3);
    expect(spreadAt(fractionOf(3, 7), 7)).toBe(3);
    expect(spreadAt(1, 3)).toBe(2);
    expect(spreadAt(0, 1)).toBe(0);
  });
});
