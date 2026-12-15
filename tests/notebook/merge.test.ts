import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { blocksAddedElsewhere } from "@/features/notebook/merge";
import { SourceNode } from "@/features/notebook/source-node";

const schema = getSchema([StarterKit, SourceNode]);
const p = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const source = (quote: string) => ({ type: "source", attrs: { quote } });
const doc = (...content: object[]) => ({ type: "doc", content });
const names = (nodes: ReturnType<typeof blocksAddedElsewhere>) =>
  nodes.map((n) => n.attrs.quote ?? n.textContent);

describe("blocks added elsewhere", () => {
  it("finds the source filed since the page was opened", () => {
    expect(
      names(
        blocksAddedElsewhere(schema, doc(p("a"), source("q")), doc(p("a"))),
      ),
    ).toEqual(["q"]);
  });

  it("keeps the same passage filed twice", () => {
    const base = doc(p("a"), source("q"));
    const server = doc(p("a"), source("q"), source("q"));
    expect(names(blocksAddedElsewhere(schema, server, base))).toEqual(["q"]);
  });

  it("adds nothing when only the title changed", () => {
    expect(blocksAddedElsewhere(schema, doc(p("a")), doc(p("a")))).toEqual([]);
  });

  it("does not bring back our own save whose answer was lost", () => {
    const server = doc(p("a edited"), source("q"));
    expect(
      names(
        blocksAddedElsewhere(schema, server, doc(p("a")), doc(p("a edited"))),
      ),
    ).toEqual(["q"]);
  });
});
