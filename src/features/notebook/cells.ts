import { type Editor, Extension } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import {
  type EditorState,
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/** Blocks that aren't running text: they stand apart on the page as cells. */
export const CELL_KINDS = {
  codeBlock: "code",
  blockquote: "quote",
  image: "image",
  horizontalRule: "rule",
  note: "note",
  source: "source",
  subpage: "subpage",
} as const;
export type CellKind = (typeof CELL_KINDS)[keyof typeof CELL_KINDS];

export const cellKind = (
  node: PMNode | null | undefined,
): CellKind | undefined =>
  node ? CELL_KINDS[node.type.name as keyof typeof CELL_KINDS] : undefined;

/** Position before the top-level block holding the selection (or selected whole). */
export function topBlockPos(state: EditorState): number | null {
  const { selection } = state;
  if (selection instanceof NodeSelection && selection.$from.depth === 0)
    return selection.from;
  const { $from } = selection;
  return $from.depth >= 1 ? $from.before(1) : null;
}

/** Positions of the top-level cells, in order. */
export function cellPositions(doc: PMNode): number[] {
  const out: number[] = [];
  doc.forEach((node, offset) => {
    if (cellKind(node)) out.push(offset);
  });
  return out;
}

const isWholeCell = (state: EditorState) =>
  state.selection instanceof NodeSelection &&
  state.selection.$from.depth === 0 &&
  !!cellKind(state.selection.node);

/** Swap the top-level block holding the selection with its neighbour; the selection travels with it. */
export function moveBlock(editor: Editor, dir: -1 | 1): boolean {
  const { state, view } = editor;
  const pos = topBlockPos(state);
  if (pos === null) return false;
  const index = state.doc.resolve(pos).index(0);
  const node = state.doc.child(index);
  const other =
    index + dir >= 0 && index + dir < state.doc.childCount
      ? state.doc.child(index + dir)
      : null;
  if (!other) return true;
  const tr = state.tr;
  let next: number;
  if (dir < 0) {
    next = pos - other.nodeSize;
    tr.delete(pos, pos + node.nodeSize).insert(next, node);
  } else {
    tr.insert(pos + node.nodeSize + other.nodeSize, node).delete(
      pos,
      pos + node.nodeSize,
    );
    next = pos + other.nodeSize;
  }
  const { selection } = state;
  tr.setSelection(
    selection instanceof NodeSelection
      ? NodeSelection.create(tr.doc, next)
      : TextSelection.create(tr.doc, next + (selection.from - pos)),
  );
  view.dispatch(tr.scrollIntoView());
  return true;
}

/** Select a whole cell (command mode, as in Jupyter). */
export function selectCell(editor: Editor, pos: number) {
  const { state, view } = editor;
  view.dispatch(
    state.tr
      .setSelection(NodeSelection.create(state.doc, pos))
      .scrollIntoView(),
  );
  view.focus();
}

/** With a whole cell selected, ↑/↓ go to the previous/next cell. */
function walk(editor: Editor, dir: -1 | 1): boolean {
  if (!isWholeCell(editor.state)) return false;
  const cells = cellPositions(editor.state.doc);
  const target = cells[cells.indexOf(editor.state.selection.from) + dir];
  if (target !== undefined) selectCell(editor, target);
  return true;
}

/** Esc inside a cell selects it whole; Esc again leaves the editor. Plain text is left alone. */
function leaveCell(editor: Editor): boolean {
  if (isWholeCell(editor.state)) {
    editor.commands.blur();
    return true;
  }
  const pos = topBlockPos(editor.state);
  if (pos === null || !cellKind(editor.state.doc.nodeAt(pos))) return false;
  selectCell(editor, pos);
  return true;
}

/** Enter on a whole cell goes back into it (or opens it, for a subpage). */
function enter(editor: Editor): boolean {
  if (!isWholeCell(editor.state)) return false;
  const { node, from } = editor.state.selection as NodeSelection;
  if (node.type.name === "subpage") {
    editor.storage.subpage?.open?.(node.attrs.pageId);
    return true;
  }
  if (node.isAtom) return true;
  const { state, view } = editor;
  view.dispatch(
    state.tr.setSelection(
      TextSelection.near(state.doc.resolve(from + node.nodeSize - 1), -1),
    ),
  );
  return true;
}

/** Opens the output under a code cell, empty when it has none yet, and puts the caret there. */
export function openOutput(editor: Editor, pos: number | null): boolean {
  const node = pos === null ? null : editor.state.doc.nodeAt(pos);
  if (pos === null || node?.type.name !== "codeBlock") return false;
  if (node.attrs.output === null)
    editor.view.dispatch(editor.state.tr.setNodeAttribute(pos, "output", ""));
  // The field is drawn by React after the change, and a closing menu takes the focus back first.
  setTimeout(() => {
    if (editor.isDestroyed) return;
    const cell = editor.view.nodeDOM(pos);
    if (cell instanceof HTMLElement)
      cell.querySelector<HTMLElement>("[data-code-output] textarea")?.focus();
  }, 50);
  return true;
}

const cellsKey = new PluginKey("notebookCells");

/**
 * Notebook cells: top-level code, quotes, images, rules and subpages get the `nb-cell` class (room for the
 * frame and its menu), and the Jupyter keys: Esc selects the cell, ↑/↓ walk cells, Enter goes back in,
 * Alt+↑/↓ move any block, Ctrl+Enter in code goes to its output. Code cells also keep that output.
 */
export const NotebookCells = Extension.create({
  name: "notebookCells",
  addGlobalAttributes() {
    const kept = (name: string, attribute: string) => ({
      default: null,
      parseHTML: (el: HTMLElement) => el.getAttribute(attribute),
      renderHTML: (attrs: Record<string, unknown>) =>
        attrs[name] === null ? {} : { [attribute]: attrs[name] },
    });
    return [
      {
        types: ["codeBlock"],
        attributes: {
          output: kept("output", "data-output"),
          outputImage: kept("outputImage", "data-output-image"),
        },
      },
    ];
  },
  addKeyboardShortcuts() {
    return {
      "Mod-Enter": () =>
        openOutput(this.editor, topBlockPos(this.editor.state)),
      "Alt-ArrowUp": () => moveBlock(this.editor, -1),
      "Alt-ArrowDown": () => moveBlock(this.editor, 1),
      ArrowUp: () => walk(this.editor, -1),
      ArrowDown: () => walk(this.editor, 1),
      Escape: () => leaveCell(this.editor),
      Enter: () => enter(this.editor),
    };
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: cellsKey,
        props: {
          decorations: (state) => {
            const decorations: Decoration[] = [];
            state.doc.forEach((node, offset) => {
              const kind = cellKind(node);
              if (kind)
                decorations.push(
                  Decoration.node(offset, offset + node.nodeSize, {
                    class: "nb-cell",
                    "data-cell": kind,
                  }),
                );
            });
            return DecorationSet.create(state.doc, decorations);
          },
        },
      }),
    ];
  },
});
