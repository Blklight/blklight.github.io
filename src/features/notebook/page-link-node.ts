import {
  type Editor,
  InputRule,
  mergeAttributes,
  Node,
  type Range,
} from "@tiptap/core";
import { NodeSelection, type Transaction } from "@tiptap/pm/state";
import type { SuggestionMatch, Trigger } from "@tiptap/suggestion";
import { foldText } from "@/lib/fold-text";
import { titleIn } from "./link-text";
import type { TreeNode } from "./tree-model";

export interface PageLinkStorage {
  /** The open page and every page it can link to; set by the notebook page. */
  currentId: string | undefined;
  pages: TreeNode[];
  /** Creates a page beside the open one and returns its id; set by the notebook page. */
  create: ((title: string) => Promise<string>) | null;
  open: ((pageId: string) => void) | null;
}

declare module "@tiptap/core" {
  interface Storage {
    pageLink: PageLinkStorage;
  }
}

/** `[[` up to the caret. Titles have spaces, so only a bracket ends it. */
export function findPageLinkMatch({ $position }: Trigger): SuggestionMatch {
  const before = $position.nodeBefore;
  if (!before?.isText || !before.text) return null;
  const match = /\[\[([^[\]]{0,80})$/.exec(before.text);
  if (!match) return null;
  const from = $position.pos - match[0].length;
  return {
    range: { from, to: $position.pos },
    query: match[1],
    text: match[0],
  };
}

const linkTo = (pageId: string) => ({ type: "pageLink", attrs: { pageId } });

export const insertPageLink = (
  editor: Editor,
  range: Range,
  pageId: string,
): boolean =>
  editor
    .chain()
    .focus()
    .insertContentAt(range, [linkTo(pageId), { type: "text", text: " " }])
    .run();

/** Creates the page, then swaps the typed `[[name` for its link, wherever typing has moved it meanwhile. */
export async function createPageLink(
  editor: Editor,
  range: Range,
  title: string,
): Promise<void> {
  const { create } = editor.storage.pageLink;
  if (!create) return;
  // The name stays as plain text until the page exists, so a failed call loses nothing.
  editor.chain().focus().insertContentAt(range, title).run();
  let from = range.from;
  let to = range.from + title.length;
  const follow = ({ transaction }: { transaction: Transaction }) => {
    from = transaction.mapping.map(from, 1);
    to = transaction.mapping.map(to, -1);
  };
  editor.on("transaction", follow);
  try {
    const pageId = await create(title);
    if (!editor.isDestroyed && editor.state.doc.textBetween(from, to) === title)
      editor.commands.insertContentAt({ from, to }, linkTo(pageId), {
        updateSelection: false,
      });
  } finally {
    editor.off("transaction", follow);
  }
}

/** A `[[link]]` to another notebook page. Only the id is stored: the title comes from the tree, so a rename shows everywhere. */
export const PageLinkNode = Node.create<Record<string, never>, PageLinkStorage>(
  {
    name: "pageLink",
    group: "inline",
    inline: true,
    atom: true,
    selectable: true,
    addStorage() {
      return { currentId: undefined, pages: [], create: null, open: null };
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
      return [{ tag: "span[data-page-link]" }];
    },
    renderHTML({ HTMLAttributes }) {
      return [
        "span",
        mergeAttributes(HTMLAttributes, { "data-page-link": "" }),
      ];
    },
    renderText({ node }) {
      return `[[${titleIn(this.storage.pages, node.attrs.pageId)}]]`;
    },
    addInputRules() {
      return [
        // Typing the whole `[[Title]]` links too, when the page exists.
        new InputRule({
          find: /\[\[([^[\]]+)\]\]$/,
          handler: ({ state, range, match }) => {
            const { pages, currentId } = this.storage;
            const name = foldText(match[1].trim());
            const page = pages.find(
              (p) => p.id !== currentId && foldText(p.title) === name,
            );
            if (!page) return null;
            state.tr.replaceWith(
              range.from,
              range.to,
              this.type.create({ pageId: page.id }),
            );
          },
        }),
      ];
    },
    addKeyboardShortcuts() {
      return {
        Enter: () => {
          const { selection } = this.editor.state;
          if (
            !(selection instanceof NodeSelection) ||
            selection.node.type !== this.type
          )
            return false;
          this.storage.open?.(selection.node.attrs.pageId);
          return true;
        },
      };
    },
  },
);
