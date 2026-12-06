import { describe, expect, it } from "vitest";
import { BOOK_INSERT_GROUPS } from "@/components/escrever/editor-toolbar";
import { filterGroups } from "@/components/escrever/slash-command";

const ids = (query: string) =>
  filterGroups(query, BOOK_INSERT_GROUPS).flatMap((g) =>
    g.blocks.map((b) => b.id),
  );

describe("book editor blocks", () => {
  it("offers only what a book page takes", () => {
    expect(ids("")).toEqual([
      "paragraph",
      "heading2",
      "heading3",
      "blockquote",
      "divider",
      "image",
    ]);
  });

  it("has no code block", () => {
    expect(ids("codigo")).toEqual([]);
  });

  it("finds the divider by name", () => {
    expect(ids("divis")).toContain("divider");
  });

  it("keeps the article editor's blocks by default", () => {
    expect(
      filterGroups("codigo").flatMap((g) => g.blocks.map((b) => b.id)),
    ).toEqual(["codeBlock"]);
  });
});
