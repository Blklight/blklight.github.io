import { type Editor, mergeAttributes, Node } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";

/**
 * Where a tutorial's text sends its reader to the exercises: one of them, or all of them while `exerciseId` is
 * null. What it shows comes from the exercises, never from the text. Shared by the editor and the reader's schema.
 */
export const ExercisesNode = Node.create({
  name: "exercises",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      exerciseId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-exercises") || null,
        renderHTML: (attrs) => ({ "data-exercises": attrs.exerciseId ?? "" }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-exercises]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes)];
  },
});

/** The exercise each block in the text opens, in the text's order; null opens them all. */
export function placedExercises(doc: PMNode): (string | null)[] {
  const placed: (string | null)[] = [];
  doc.descendants((node) => {
    if (node.type.name === ExercisesNode.name)
      placed.push(node.attrs.exerciseId);
  });
  return placed;
}

/** Puts the block after the paragraph the author was in. The text has one per exercise, so an earlier one moves. */
export function placeExercises(editor: Editor, exerciseId: string | null) {
  const { state, view } = editor;
  const { doc, selection, tr } = state;
  const { $to } = selection;
  const block = state.schema.nodes[ExercisesNode.name].create({ exerciseId });

  // An untouched editor keeps its cursor at the very start: the end of the text is the better guess.
  if (selection instanceof TextSelection && selection.to <= 1)
    tr.insert(doc.content.size, block);
  else if ($to.depth === 1 && $to.parent.content.size === 0)
    tr.replaceWith($to.before(1), $to.after(1), block);
  else tr.insert($to.depth ? $to.after(1) : selection.to, block);

  doc.descendants((node, pos) => {
    if (node.type === block.type && node.attrs.exerciseId === exerciseId) {
      // Whatever went in at this very spot stays on its own side.
      const from = tr.mapping.map(pos, 1);
      tr.delete(from, from + node.nodeSize);
    }
  });
  tr.doc.descendants((node, pos) => {
    if (node.type === block.type && node.attrs.exerciseId === exerciseId)
      // Selected, so the next block placed goes after this one.
      tr.setSelection(NodeSelection.create(tr.doc, pos));
  });
  view.dispatch(tr);
  const placed = view.nodeDOM(view.state.selection.from);
  if (placed instanceof HTMLElement) placed.scrollIntoView({ block: "center" });
}
