import type { JSONContent } from "@tiptap/core";

/** The example's pages: the first holds the others. */
export const EXAMPLE_PAGES = ["start", "blocks", "links", "reading"] as const;
export type ExamplePage = (typeof EXAMPLE_PAGES)[number];

/** Strings take `**bold**`, `` `code` `` and `[[page]]`, a link to a page of the example. */
export interface ExampleText {
  titles: Record<ExamplePage, string>;
  start: {
    intro: string;
    howTitle: string;
    how: string[];
    insideTitle: string;
    inside: string;
    note: [title: string, text: string];
  };
  blocks: {
    intro: string;
    insert: string[];
    note: [title: string, text: string];
    cellsTitle: string;
    cells: string[];
    codeTitle: string;
    code: string;
    codeCaption: string;
  };
  links: {
    intro: string;
    try: string;
    backTitle: string;
    back: string;
    graph: string;
  };
  reading: {
    intro: string;
    steps: string[];
    marksTitle: string;
    marks: string;
    articleTitle: string;
    article: string;
  };
}

type Ids = Record<ExamplePage, string>;

/** Not tied to the interface's language: the same few lines of Python everywhere. */
const CODE = `grades = [7.5, 8.0, 9.5]
print(sum(grades) / len(grades))`;

const MARKS = /(\*\*[^*]+\*\*|`[^`]+`|\[\[\w+\]\])/;

export function exampleBody(
  page: ExamplePage,
  text: ExampleText,
  ids: Ids,
): JSONContent {
  const inline = (line: string): JSONContent[] =>
    line
      .split(MARKS)
      .filter(Boolean)
      .map((part) => {
        if (part.startsWith("**"))
          return {
            type: "text",
            text: part.slice(2, -2),
            marks: [{ type: "bold" }],
          };
        if (part.startsWith("`"))
          return {
            type: "text",
            text: part.slice(1, -1),
            marks: [{ type: "code" }],
          };
        const linked = part.match(/^\[\[(\w+)\]\]$/)?.[1];
        if (linked && linked in ids)
          return {
            type: "pageLink",
            attrs: { pageId: ids[linked as ExamplePage] },
          };
        return { type: "text", text: part };
      });
  const p = (line: string) => ({ type: "paragraph", content: inline(line) });
  const h = (line: string) => ({
    type: "heading",
    attrs: { level: 2 },
    content: [{ type: "text", text: line }],
  });
  const list = (type: "bulletList" | "orderedList", lines: string[]) => ({
    type,
    content: lines.map((line) => ({ type: "listItem", content: [p(line)] })),
  });
  const note = ([title, line]: [string, string], color: string) => ({
    type: "note",
    attrs: { title, color },
    content: [p(line)],
  });
  const subpage = (key: ExamplePage) => ({
    type: "subpage",
    attrs: { pageId: ids[key] },
  });

  const { start, blocks, links, reading } = text;
  const bodies: Record<ExamplePage, JSONContent[]> = {
    start: [
      p(start.intro),
      h(start.howTitle),
      list("bulletList", start.how),
      h(start.insideTitle),
      p(start.inside),
      subpage("blocks"),
      subpage("links"),
      subpage("reading"),
      note(start.note, "azul"),
    ],
    blocks: [
      p(blocks.intro),
      list("bulletList", blocks.insert),
      note(blocks.note, "amarelo"),
      h(blocks.cellsTitle),
      list("bulletList", blocks.cells),
      h(blocks.codeTitle),
      p(blocks.code),
      {
        type: "codeBlock",
        attrs: {
          language: "python",
          caption: blocks.codeCaption,
          output: "8.333333333333334",
        },
        content: [{ type: "text", text: CODE }],
      },
    ],
    links: [
      p(links.intro),
      p(links.try),
      h(links.backTitle),
      p(links.back),
      p(links.graph),
    ],
    reading: [
      p(reading.intro),
      list("orderedList", reading.steps),
      h(reading.marksTitle),
      p(reading.marks),
      h(reading.articleTitle),
      p(reading.article),
    ],
  };
  return { type: "doc", content: bodies[page] };
}
