import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BookCover } from "@/components/binding/book-cover";
import { patternShapes, seedFrom } from "@/components/binding/cover/pattern";
import { normalizeCoverStyle } from "@/components/binding/cover/style";
import { titleSize } from "@/components/binding/cover/title-fit";

vi.mock("next/font/google", () => ({
  Crimson_Pro: () => ({ variable: "font-crimson" }),
}));

describe("titleSize", () => {
  const opts = { width: 520, max: 120, min: 28, em: 0.55 };

  it("shrinks until the longest word fits, never below the floor", () => {
    const size = titleSize("Anticonstitucionalissimamente", opts);
    expect(size).toBeLessThanOrEqual(520 / (29 * 0.55));
    expect(size).toBeGreaterThanOrEqual(28);
  });

  it("keeps the largest size when every word fits", () => {
    expect(titleSize("Um livro", opts)).toBe(120);
  });
});

describe("normalizeCoverStyle", () => {
  it("sets dark text on a light colour and light text on a dark one", () => {
    expect(
      normalizeCoverStyle({ mode: "plain", background: "#ffffff" }, false).ink,
    ).toBe("#1A1A1A");
    expect(
      normalizeCoverStyle({ mode: "plain", background: "#1b1f2a" }, false).ink,
    ).toBe("#FFFFFF");
  });

  it("reads a cover saved in the old palette shape", () => {
    expect(
      normalizeCoverStyle({ palette: "ink", face: "garamond" }, false),
    ).toMatchObject({ mode: "plain", face: "serif", background: "#1b1f2a" });
  });

  it("draws an image cover when there is an image and no style", () => {
    expect(normalizeCoverStyle(null, true).mode).toBe("image");
  });
});

describe("patternShapes", () => {
  it("draws the same pattern for the same seed and another for another seed", () => {
    expect(patternShapes(7, "grid", 1356, 808)).toEqual(
      patternShapes(7, "grid", 1356, 808),
    );
    expect(patternShapes(8, "grid", 1356, 808)).not.toEqual(
      patternShapes(7, "grid", 1356, 808),
    );
  });

  it("seeds from the title", () => {
    expect(seedFrom("Um livro")).toBe(seedFrom("Um livro"));
    expect(seedFrom("Um livro")).not.toBe(seedFrom("Outro livro"));
  });
});

describe("BookCover", () => {
  it("sets the typographic title without hyphens", () => {
    render(
      <BookCover
        cover={{ title: "Um livro", author: "Ana" }}
        style={{ mode: "model", model: "typographic" }}
      />,
    );
    expect(screen.getByText("Um livro").style.hyphens).toBe("none");
  });
});
