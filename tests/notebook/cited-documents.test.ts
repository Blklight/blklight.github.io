import { describe, expect, it } from "vitest";
import { citedDocuments } from "@/features/notebook/cited-documents";

const source = (documentId: string, quote: string) => ({
  type: "source",
  attrs: { documentId, quote },
});

describe("cited documents", () => {
  it("groups passages by document, with the block each one is in", () => {
    const found = citedDocuments({
      type: "doc",
      content: [
        source("a", "um"),
        { type: "paragraph" },
        { type: "note", content: [source("b", "dentro da nota")] },
        source("a", "dois"),
      ],
    });
    expect(
      found.map((d) => [
        d.documentId,
        d.passages.map((p) => [p.index, p.source.quote]),
      ]),
    ).toEqual([
      [
        "a",
        [
          [0, "um"],
          [3, "dois"],
        ],
      ],
      ["b", [[2, "dentro da nota"]]],
    ]);
  });

  it("is empty for a blank page", () => {
    expect(citedDocuments(null)).toEqual([]);
  });
});
