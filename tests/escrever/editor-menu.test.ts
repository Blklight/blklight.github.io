import { describe, expect, it } from "vitest";
import { arrowTarget } from "@/components/escrever/editor-menu";

const box = (left: number, top: number, width: number) => ({
  left,
  top,
  width,
});
// A strip of four over two rows of two.
const BOXES = [
  box(0, 0, 50),
  box(50, 0, 50),
  box(100, 0, 50),
  box(150, 0, 50),
  box(0, 40, 100),
  box(100, 40, 100),
  box(0, 80, 100),
];

describe("arrow keys in the insert menu", () => {
  it("goes sideways one by one and wraps", () => {
    expect(arrowTarget("ArrowRight", 3, BOXES)).toBe(4);
    expect(arrowTarget("ArrowLeft", 0, BOXES)).toBe(6);
  });

  it("goes to the closest item of the next row", () => {
    expect(arrowTarget("ArrowDown", 3, BOXES)).toBe(5);
    expect(arrowTarget("ArrowDown", 5, BOXES)).toBe(6);
    expect(arrowTarget("ArrowUp", 6, BOXES)).toBe(4);
  });

  it("wraps past the last row", () => {
    expect(arrowTarget("ArrowDown", 6, BOXES)).toBe(0);
  });
});
