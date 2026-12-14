import { mergeAttributes, Node } from "@tiptap/core";

/** A note of your own on a notebook page: a title on its tab, a paper color, and text inside. */
export const NoteNode = Node.create({
  name: "note",
  group: "block",
  content: "block+",
  defining: true,
  draggable: true,
  addAttributes() {
    return {
      title: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-title") ?? "",
        renderHTML: (attrs) => ({ "data-title": attrs.title }),
      },
      color: {
        default: "amarelo",
        parseHTML: (el) => el.getAttribute("data-color") ?? "amarelo",
        renderHTML: (attrs) => ({ "data-color": attrs.color }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-note]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-note": "" }), 0];
  },
});
