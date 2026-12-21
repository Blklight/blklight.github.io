import type { Editor } from "@tiptap/core";

/** Puts a new, untitled band at the document's end, in place of the empty line the editor keeps there. */
export function appendSection(editor: Editor) {
  const { doc } = editor.state;
  const last = doc.lastChild;
  const end = doc.content.size;
  const from =
    last?.type.name === "paragraph" && last.content.size === 0
      ? end - last.nodeSize
      : end;
  editor
    .chain()
    .insertContentAt({ from, to: end }, [
      { type: "plate", attrs: { title: "" } },
      { type: "paragraph" },
    ])
    .run();
}
