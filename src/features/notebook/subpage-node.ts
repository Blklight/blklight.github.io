import { mergeAttributes, Node } from "@tiptap/core";

export interface SubpageStorage {
  /** Creates a child page of the open one and returns its id; set by the notebook page. */
  create: (() => Promise<string | undefined>) | null;
  /** Opens a page; set by the notebook page. */
  open: ((pageId: string) => void) | null;
}

declare module "@tiptap/core" {
  interface Storage {
    subpage: SubpageStorage;
  }
}

/**
 * A link to a child page, shown as a card. Only the id is stored: the title comes from the tree, so a
 * rename shows everywhere. Removing the block keeps the page in the tree.
 */
export const SubpageNode = Node.create<Record<string, never>, SubpageStorage>({
  name: "subpage",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addStorage() {
    return { create: null, open: null };
  },
  addAttributes() {
    return {
      pageId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-page-id"),
        renderHTML: (attrs) => ({ "data-page-id": attrs.pageId }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "div[data-subpage]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-subpage": "" })];
  },
});
