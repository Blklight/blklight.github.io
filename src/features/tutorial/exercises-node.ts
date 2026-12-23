import { type Editor, mergeAttributes, Node } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import {
  NodeSelection,
  TextSelection,
  type Transaction,
} from "@tiptap/pm/state";
import { insertTopLevel } from "@/lib/insert-top-level";
import { type ExerciseBlock, exerciseBlock, REST_BLOCK } from "./blocks";

/**
 * Where a tutorial's text sends its reader to the exercises about what was just read, or to the ones in no other
 * block. It keeps which ones and a name; what they ask comes from the exercises, never from the text. Shared by the
 * editor and the reader's schema. `exerciseBlock` reads the attributes.
 */
export const ExercisesNode = Node.create({
  name: "exercises",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    const attribute = (html: string) => ({
      default: null,
      parseHTML: (el: HTMLElement) => el.getAttribute(html) || null,
    });
    return {
      blockId: {
        ...attribute("data-block"),
        renderHTML: ({ blockId }) => (blockId ? { "data-block": blockId } : {}),
      },
      /** What a block had before it held a group. */
      exerciseId: {
        ...attribute("data-exercises"),
        renderHTML: ({ exerciseId }) => ({
          "data-exercises": exerciseId ?? "",
        }),
      },
      exerciseIds: {
        default: null,
        parseHTML: (el) =>
          el.getAttribute("data-group")?.split(" ").filter(Boolean) ?? null,
        renderHTML: ({ exerciseIds }) =>
          exerciseIds ? { "data-group": exerciseIds.join(" ") } : {},
      },
      title: {
        ...attribute("data-title"),
        renderHTML: ({ title }) => (title ? { "data-title": title } : {}),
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

function eachBlock(
  doc: PMNode,
  visit: (block: ExerciseBlock, pos: number, node: PMNode) => void,
) {
  doc.descendants((node, pos) => {
    if (node.type.name === ExercisesNode.name)
      visit(exerciseBlock(node.attrs), pos, node);
  });
}

/** The blocks in the text being edited, in its order. */
export function placedBlocks(doc: PMNode): ExerciseBlock[] {
  const blocks: ExerciseBlock[] = [];
  eachBlock(doc, (block) => blocks.push(block));
  return blocks;
}

function edit(
  tr: Transaction,
  change: (block: ExerciseBlock) => Partial<Pick<ExerciseBlock, "title">> & {
    ids?: string[];
  },
) {
  eachBlock(tr.doc, (block, pos) => {
    // The one for the rest holds nothing of its own.
    if (!block.ids) return;
    const { ids, title } = change(block);
    if (ids && ids.join() !== block.ids.join())
      tr.setNodeAttribute(pos, "exerciseIds", ids);
    if (title !== undefined && title !== block.title)
      tr.setNodeAttribute(pos, "title", title);
  });
  return tr;
}

const dispatch = ({ view }: Editor, tr: Transaction) => {
  if (tr.docChanged) view.dispatch(tr);
};

export const renameBlock = (editor: Editor, key: string, title: string) =>
  dispatch(
    editor,
    edit(editor.state.tr, (b) => (b.key === key ? { title } : {})),
  );

export const orderBlock = (editor: Editor, key: string, ids: string[]) =>
  dispatch(
    editor,
    edit(editor.state.tr, (b) => (b.key === key ? { ids } : {})),
  );

const putInto = (tr: Transaction, id: string, key: string | null) =>
  edit(tr, (b) => {
    const others = b.ids?.filter((other) => other !== id) ?? [];
    return { ids: b.key === key ? [...others, id] : others };
  });

/** Puts an exercise at the end of a block, out of any other; null, or a block that is gone, leaves it in none. */
export const moveExercise = (editor: Editor, id: string, key: string | null) =>
  dispatch(editor, putInto(editor.state.tr, id, key));

/** Takes a block out of the text. Its exercises stay, in no block. */
export function removeBlock(editor: Editor, key: string) {
  const { tr } = editor.state;
  eachBlock(tr.doc, (block, pos, node) => {
    const from = tr.mapping.map(pos);
    if (block.key === key) tr.delete(from, from + node.nodeSize);
  });
  dispatch(editor, tr);
}

/**
 * Puts a block after the paragraph the author was in: the one with this key, which moves if it is in the text, or a
 * new one, that may take an exercise along.
 */
export function placeBlock(
  editor: Editor,
  key: string = crypto.randomUUID(),
  exerciseId?: string,
) {
  const { state, view } = editor;
  const { tr } = state;
  if (exerciseId) putInto(tr, exerciseId, null);
  const { doc, selection } = tr;
  const old: { pos: number; node: PMNode }[] = [];
  eachBlock(doc, (block, pos, node) => {
    if (block.key === key) old.push({ pos, node });
  });
  const type = state.schema.nodes[ExercisesNode.name];
  const block = type.create(
    old[0]?.node.attrs ??
      (key === REST_BLOCK.key
        ? null
        : { blockId: key, exerciseIds: exerciseId ? [exerciseId] : [] }),
  );

  const before = tr.mapping.maps.length;
  // An untouched editor keeps its cursor at the very start: the end of the text is the better guess.
  if (selection instanceof TextSelection && selection.to <= 1)
    tr.insert(doc.content.size, block);
  else insertTopLevel(tr, block);

  for (const { pos, node } of old) {
    // Whatever went in at this very spot stays on its own side.
    const from = tr.mapping.slice(before).map(pos, 1);
    tr.delete(from, from + node.nodeSize);
  }
  eachBlock(tr.doc, (placed, pos) => {
    // Selected, so the next block placed goes after this one.
    if (placed.key === key) tr.setSelection(NodeSelection.create(tr.doc, pos));
  });
  view.dispatch(tr);
  const placed = view.nodeDOM(view.state.selection.from);
  if (placed instanceof HTMLElement) placed.scrollIntoView({ block: "center" });
}
