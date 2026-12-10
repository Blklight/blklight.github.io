import { describe, expect, it } from "vitest";
import { cardLook } from "@/components/feed/cards/card-look";
import type { DocumentCard } from "@/types/api.types";

const style = (
  coverSettings: Record<string, unknown> | null,
  cardSettings: Record<string, unknown> | null = null,
): DocumentCard["style"] => ({
  typography: "sans",
  paperStyle: null,
  paperTexture: null,
  coverSettings,
  cardSettings,
});

describe("cardLook", () => {
  it("falls back to the model duotone without any filter", () => {
    expect(cardLook(style(null)).filter("duo-sky")).toBe("url(#if-duo-sky)");
    expect(cardLook(style(null)).filter()).toBe("none");
  });

  it("inherits the cover look", () => {
    const look = cardLook(
      style({
        filter: "riso",
        position: "20% 80%",
        zoom: 2,
        textures: ["grain"],
      }),
    );
    expect(look.filter("duo-sky")).toBe("url(#if-riso)");
    expect(look.imageStyle).toMatchObject({
      objectPosition: "20% 80%",
      transform: "scale(2)",
    });
    expect(look.textures).toEqual(["grain"]);
  });

  it("lets the card override the cover, including real colors", () => {
    const look = cardLook(
      style(
        { filter: "riso", textures: ["grain"] },
        { filter: "none", textures: ["veil"], position: null },
      ),
    );
    expect(look.filter("duo-sky")).toBe("none");
    expect(look.textures).toEqual(["veil"]);
    expect(look.imageStyle.objectPosition).toBe("center");
  });

  it("keeps the model duotone when the card asks for it", () => {
    const look = cardLook(style({ filter: "riso" }, { filter: "model" }));
    expect(look.filter("duo-sky")).toBe("url(#if-duo-sky)");
  });
});
