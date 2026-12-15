import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";
import {
  linkChoices,
  plainText,
  withLinkTitles,
} from "@/features/notebook/link-text";
import {
  createPageLink,
  findPageLinkMatch,
  PageLinkNode,
} from "@/features/notebook/page-link-node";

const page = (id: string, title: string) => ({ id, title, parentId: null });
const PAGES = [
  page("a", "Método"),
  page("b", "O método novo"),
  page("c", "Fim"),
];

let editor: Editor;
const write = (text: string) => {
  editor = new Editor({
    extensions: [StarterKit, PageLinkNode],
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text }] }],
    },
  });
  editor.commands.setTextSelection(text.length + 1);
  return editor;
};
const match = (text: string) =>
  findPageLinkMatch({
    $position: write(text).state.selection.$from,
  } as Parameters<typeof findPageLinkMatch>[0]);
const firstLine = () => editor.getJSON().content?.[0].content;

afterEach(() => editor?.destroy());

describe("[[ choices", () => {
  it("ignores accents, puts titles that start with the text first, leaves the open page out", () => {
    const found = linkChoices(PAGES, "metodo");
    expect(found).toEqual({ pages: [PAGES[0], PAGES[1]], create: null });
    expect(linkChoices(PAGES, "met", "a")).toEqual({
      pages: [PAGES[1]],
      create: "met",
    });
  });

  it("does not offer to create a page with the open page's own name", () => {
    expect(linkChoices(PAGES, "fim", "c")).toEqual({ pages: [], create: null });
  });
});

describe("[[ in the text", () => {
  it("takes titles with spaces, and ends at a bracket", () => {
    expect(match("ver [[o método")).toEqual({
      range: { from: 5, to: 15 },
      query: "o método",
      text: "[[o método",
    });
    expect(match("ver [[fim]]")).toBeNull();
    expect(match("lista[0")).toBeNull();
  });

  it("puts the link of a new page in place of its name, after more typing before it", async () => {
    write("ver [[Nova");
    let done: (id: string) => void = () => {};
    editor.storage.pageLink.create = () =>
      new Promise((resolve) => {
        done = resolve;
      });
    const created = createPageLink(editor, { from: 5, to: 11 }, "Nova");
    editor.commands.insertContentAt(1, "ah, ");
    done("n");
    await created;
    expect(firstLine()).toEqual([
      { type: "text", text: "ah, ver " },
      { type: "pageLink", attrs: { pageId: "n" } },
    ]);
  });

  it("keeps the typed name when the page cannot be created", async () => {
    write("ver [[Nova");
    editor.storage.pageLink.create = () => Promise.reject(new Error("offline"));
    await expect(
      createPageLink(editor, { from: 5, to: 11 }, "Nova"),
    ).rejects.toThrow();
    expect(firstLine()).toEqual([{ type: "text", text: "ver Nova" }]);
  });
});

it("reads a body with the linked titles in it", () => {
  const body = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "ver " },
          { type: "pageLink", attrs: { pageId: "c" } },
        ],
      },
      { type: "paragraph", content: [{ type: "text", text: "outro" }] },
    ],
  };
  expect(plainText(withLinkTitles(body, PAGES))).toBe("ver Fim\noutro");
});
