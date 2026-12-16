import { getSchema, type JSONContent } from "@tiptap/core";
import { Node } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { CodeBlockNode } from "@/features/documents/code-block-node";
import { NotebookCells } from "@/features/notebook/cells";
import { EXAMPLE_PAGES, exampleBody } from "@/features/notebook/example";
import { EXAMPLE_TEXTS } from "@/features/notebook/example-texts";
import { NoteNode } from "@/features/notebook/note-node";
import { PageLinkNode } from "@/features/notebook/page-link-node";
import { SubpageNode } from "@/features/notebook/subpage-node";
import { LANGUAGES } from "@/store/useLanguageStore";

const schema = getSchema([
  StarterKit.configure({ codeBlock: false }),
  CodeBlockNode,
  NotebookCells,
  NoteNode,
  PageLinkNode,
  SubpageNode,
]);
const ids = { start: "s", blocks: "b", links: "l", reading: "r" };
const all = (node: JSONContent): JSONContent[] => [
  node,
  ...(node.content ?? []).flatMap(all),
];

describe.each(LANGUAGES)("example notebook in %s", (language) => {
  it.each(EXAMPLE_PAGES)("page %s loads, with no markup left over", (page) => {
    const body = exampleBody(page, EXAMPLE_TEXTS[language], ids);
    Node.fromJSON(schema, body).check();
    for (const node of all(body)) {
      if (node.type === "pageLink")
        expect(Object.values(ids)).toContain(node.attrs?.pageId);
      // `[[` alone is what the page tells the person to type.
      if (node.type === "text" && !node.marks)
        expect(node.text).not.toMatch(/\*\*|`|\[\[|\{/);
    }
  });
});
