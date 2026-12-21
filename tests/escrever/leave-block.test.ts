import { Editor } from "@tiptap/core";
import type { Editor as ReactEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, expect, it } from "vitest";
import { leaveBlock } from "@/components/escrever/project/block-frame";
import { PROJECT_NODES } from "@/features/project/project-nodes";

let editor: Editor;
afterEach(() => editor.destroy());

it("puts the cursor in the text after the block, past the next block when it has none", () => {
  editor = new Editor({
    extensions: [StarterKit, ...PROJECT_NODES],
    content: {
      type: "doc",
      content: [
        { type: "plate", attrs: { title: "Um" } },
        { type: "plateQuote", attrs: { text: "Q" } },
        { type: "paragraph", content: [{ type: "text", text: "fim" }] },
      ],
    },
  });
  const plate = editor.state.doc.child(0);
  leaveBlock({ editor: editor as ReactEditor, getPos: () => 0, node: plate })();
  const { $from, empty } = editor.state.selection;
  expect(empty).toBe(true);
  expect($from.parent.textContent).toBe("fim");
});
