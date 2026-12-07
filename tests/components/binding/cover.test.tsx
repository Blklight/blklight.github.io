import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BookCover } from "@/components/binding/book-cover";
import { CoverPart } from "@/components/binding/cover/cover-part";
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

describe("long titles on the front", () => {
  it.each([
    ["sans", false, 0.62],
    ["mono", false, 0.62],
    ["sans", true, 0.62 * 1.2],
  ] as const)("fit one long word in %s (caps %s)", (face, uppercase, em) => {
    const { container } = render(
      <CoverPart
        part="front"
        data={{ title: "Anticonstitucionalissimamente", author: "" }}
        style={normalizeCoverStyle(
          { mode: "model", model: "typographic", face, uppercase },
          false,
        )}
      />,
    );
    const title = [...container.querySelectorAll("p")].find(
      (p) => p.textContent === "Anticonstitucionalissimamente",
    ) as HTMLElement;
    const size = Number.parseFloat(title.style.fontSize);
    expect(size * 29 * em).toBeLessThanOrEqual(630 - 112);
  });
});

describe("front mark and textures", () => {
  const front = (extra: object) =>
    render(
      <CoverPart
        part="front"
        data={{ title: "Um livro", author: "Ana" }}
        style={normalizeCoverStyle({ mode: "plain", ...extra }, false)}
      />,
    ).container;

  it("sets the logo on the front only when asked", () => {
    expect(
      front({}).querySelector('img[src="/blklight-black.svg"]'),
    ).toBeNull();
    const corner = front({ logo: "corner" }).querySelector(
      'img[src="/blklight-black.svg"]',
    )?.parentElement?.parentElement;
    expect(corner).toHaveStyle({ right: "48px", bottom: "48px" });
  });

  it("moves the mark to the head when an image cover's title sits at the foot", () => {
    const c = render(
      <CoverPart
        part="front"
        data={{ title: "Um livro", author: "Ana", imageUrl: "/x.webp" }}
        style={normalizeCoverStyle({ mode: "image", logo: "corner" }, true)}
      />,
    ).container;
    const mark = c.querySelector('img[src^="/blklight-"]')?.parentElement
      ?.parentElement;
    expect(mark).toHaveStyle({ top: "48px" });
  });

  it("lays the chosen textures over the cover", () => {
    const c = front({ textures: ["grain", "veil"] });
    expect(c.querySelector(".background-texture")).not.toBeNull();
    expect(c.querySelector(".texture-item")).not.toBeNull();
    expect(front({}).querySelector(".texture-item")).toBeNull();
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
