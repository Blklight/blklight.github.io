import { describe, expect, it } from "vitest";
import { spineWidth } from "@/components/binding/spine";

describe("spineWidth", () => {
  it("keeps a trail thinner than a book of the same size", () => {
    expect(spineWidth("trail", 10)).toBeLessThan(spineWidth("book", 10));
  });

  it("grows with the content and stays within its range", () => {
    expect(spineWidth("trail", 12)).toBeGreaterThan(spineWidth("trail", 4));
    expect(spineWidth("trail", 0)).toBe(36);
    expect(spineWidth("trail", 500)).toBe(60);
    expect(spineWidth("book", 500)).toBe(110);
  });
});
