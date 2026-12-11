import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CoverImage } from "@/components/document/cover-image";
import { cardLook } from "@/components/feed/cards/card-look";
import { printInk } from "@/components/image-filters/print/ids";
import { normalizeCover } from "@/features/documents/document-read";

describe("print settings", () => {
  it("inks the print from the cover filter", () => {
    expect(printInk("none")).toEqual({ ink: null, original: true });
    expect(printInk("grayscale")).toEqual({ ink: null, original: false });
    expect(printInk("sepia")).toEqual({ ink: "duo-sepia", original: false });
    expect(printInk("duo-teal")).toEqual({ ink: "duo-teal", original: false });
  });

  it("keeps only known textures, overlay on by default", () => {
    expect(normalizeCover({ print: "halftone" })).toMatchObject({
      print: "halftone",
      printOverlay: true,
    });
    expect(normalizeCover({ print: "nope" }).print).toBe("none");
    expect(
      normalizeCover({ print: "vhs", printOverlay: false }).printOverlay,
    ).toBe(false);
  });

  it("lets the card drop or replace the cover's print", () => {
    const style = (cardSettings: Record<string, unknown>) =>
      ({
        coverSettings: { print: "engraving", position: "left top" },
        cardSettings,
      }) as never;
    expect(cardLook(style({ print: "none" })).print("x.jpg")).toBeNull();
    expect(cardLook(style({})).print("x.jpg")).toMatchObject({
      texture: "engraving",
      original: true,
      fx: 0,
      fy: 0,
    });
    expect(cardLook(style({})).print("x.jpg", "duo-article")).toMatchObject({
      ink: "duo-article",
    });
  });
});

describe("print on the cover", () => {
  it("puts only the filtered print in the hover layer", () => {
    const { container } = render(
      <CoverImage
        src="/c.jpg"
        cover={{
          position: "center",
          borderRadius: 0,
          height: 200,
          filter: "duo-sepia",
          filterHoverBehavior: "remove",
          print: "halftone",
        }}
      />,
    );
    expect(
      container.querySelector("div.group-hover\\/cover\\:opacity-0"),
    ).not.toBeNull();
  });
});
