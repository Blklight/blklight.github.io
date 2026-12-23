import { describe, expect, it } from "vitest";
import {
  cardModelsFor,
  feedCardType,
  hasCustomPaper,
  toBentoItem,
  toBentoItems,
} from "@/features/documents/to-bento-item";
import type { DocumentCard } from "@/types/api.types";

const WITH_COVER = ["cover", "media", "pasta", "linhas", "hud", "vertical"];
const PLAIN = ["text", "headline", "jornal", "linhas"];

const doc = (over: Partial<DocumentCard> = {}): DocumentCard => ({
  id: "doc-1",
  title: "Título",
  abstract: null,
  coverImageUrl: null,
  slug: "titulo",
  typeName: "article",
  publishedAt: "2026-11-16T00:00:00.000Z",
  author: { username: "ana", displayName: null, avatarUrl: null },
  authorship: { publicIdentifier: "x" },
  likesCount: 0,
  category: null,
  tags: [],
  organization: null,
  ...over,
});

const style = (paperStyle: unknown, paperTexture: unknown) =>
  ({ typography: "sans", paperStyle, paperTexture }) as DocumentCard["style"];

describe("feed card type", () => {
  it("uses an image model when there is a cover", () => {
    expect(WITH_COVER).toContain(
      feedCardType(doc({ coverImageUrl: "https://x/y.jpg" })),
    );
  });

  it("uses the paper card for a custom paper color or texture", () => {
    expect(feedCardType(doc({ style: style({ bg: "#D7CCC8" }, null) }))).toBe(
      "paper",
    );
    expect(feedCardType(doc({ style: style(null, { type: "dots" }) }))).toBe(
      "paper",
    );
  });

  it("uses a plain model for the default paper", () => {
    expect(
      hasCustomPaper(style({ mode: "default", bg: null }, { type: "none" })),
    ).toBe(false);
    expect(PLAIN).toContain(feedCardType(doc()));
  });

  it("keeps a document's model when the list is filtered", () => {
    const docs = Array.from({ length: 40 }, (_, i) =>
      doc({ id: `d-${i}`, coverImageUrl: i % 2 ? "https://x/y.jpg" : null }),
    );
    const byId = (list: DocumentCard[]) =>
      new Map(toBentoItems(list).map((it) => [it.id, it.type]));
    const all = byId(docs);
    for (const [id, type] of byId(docs.filter((_, i) => i % 3 === 0)))
      expect(type).toBe(all.get(id));
  });

  it("keeps models stable when a page is appended", () => {
    const first = Array.from({ length: 5 }, (_, i) =>
      doc({ id: `p-${i}`, coverImageUrl: i % 2 ? "https://x/y.jpg" : null }),
    );
    const more = [...first, doc({ id: "p-5" }), doc({ id: "p-6" })];
    expect(toBentoItems(more).slice(0, 5)).toEqual(toBentoItems(first));
  });

  it("keeps the same model for the same document", () => {
    expect(feedCardType(doc({ id: "abc" }))).toBe(
      feedCardType(doc({ id: "abc" })),
    );
  });

  it("keys the bento item by the document id", () => {
    const item = toBentoItem(doc());
    expect(item.id).toBe("doc-1");
    expect(item.data.title).toBe("Título");
  });
});

it.each([
  ["https://x/y.jpg", WITH_COVER],
  [null, PLAIN],
])("draws every model of the pool (cover: %s)", (coverImageUrl, pool) => {
  const drawn = Array.from({ length: 200 }, (_, i) =>
    feedCardType(doc({ id: `m-${i}`, coverImageUrl })),
  );
  expect(new Set(drawn)).toEqual(new Set(pool));
});

describe("author-picked card model", () => {
  const picked = (model: string, over: Partial<DocumentCard> = {}) =>
    doc({
      ...over,
      style: {
        typography: "sans",
        paperStyle: null,
        paperTexture: null,
        cardSettings: { model },
      },
    });

  it("uses the model the author picked", () => {
    expect(feedCardType(picked("headline"))).toBe("headline");
    expect(
      feedCardType(picked("media", { coverImageUrl: "https://x/y.jpg" })),
    ).toBe("media");
  });

  it("reads the old backdrop pick as the poster", () => {
    expect(
      feedCardType(picked("backdrop", { coverImageUrl: "https://x/y.jpg" })),
    ).toBe("cover");
  });

  it("ignores image models without a cover and unknown models", () => {
    expect(PLAIN).toContain(feedCardType(picked("media")));
    expect(PLAIN).toContain(feedCardType(picked("bogus")));
  });

  it("offers image models only with a cover", () => {
    expect(cardModelsFor({ coverImageUrl: null })).not.toContain("cover");
    expect(cardModelsFor({ coverImageUrl: "https://x/y.jpg" })).toContain(
      "cover",
    );
  });
});
