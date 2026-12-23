/** A block in a tutorial's text: a group of its exercises, about what was just read. */
export interface ExerciseBlock {
  key: string;
  /** In the order they are asked. Null for the block of the ones that are in no other. */
  ids: string[] | null;
  title: string;
}

type Identified = { id: string };

export const REST_BLOCK: ExerciseBlock = { key: "rest", ids: null, title: "" };

/** Where the contents lead to. */
export const blockAnchor = ({ key }: ExerciseBlock) => `exercises-${key}`;

const text = (value: unknown) => (typeof value === "string" ? value : "");

/** Reads a block's attributes. Before groups, a block had only `exerciseId`: it is a group of one. */
export function exerciseBlock(
  attrs: Record<string, unknown> | null | undefined,
): ExerciseBlock {
  const first = text(attrs?.exerciseId);
  const key = text(attrs?.blockId) || first;
  if (!key) return REST_BLOCK;
  const ids = attrs?.exerciseIds;
  return {
    key,
    ids: Array.isArray(ids)
      ? ids.filter((id) => typeof id === "string")
      : first
        ? [first]
        : [],
    title: text(attrs?.title),
  };
}

/** The blocks in a document's saved text, in its order. */
export function blocksInContent(
  content: Record<string, unknown> | null,
): ExerciseBlock[] {
  const nodes = Array.isArray(content?.content) ? content.content : [];
  return nodes.flatMap((node) =>
    node?.type === "exercises" ? [exerciseBlock(node.attrs)] : [],
  );
}

/** A block's exercises, without the ones that are gone. */
export const exercisesOf = <T extends Identified>(
  { ids }: ExerciseBlock,
  exercises: T[],
  blocks: ExerciseBlock[],
): T[] =>
  ids
    ? ids.flatMap((id) => exercises.find((e) => e.id === id) ?? [])
    : exercises.filter((e) => !blocks.some((b) => b.ids?.includes(e.id)));

/** All of them as they come in the text; the ones in no block go last, as the author listed them. */
export const inTextOrder = <T extends Identified>(
  exercises: T[],
  blocks: ExerciseBlock[],
): T[] => [
  ...new Set(
    [...blocks.filter((b) => b.ids), REST_BLOCK].flatMap((b) =>
      exercisesOf(b, exercises, blocks),
    ),
  ),
];

/** Whether a block for the rest must come after the text. An assessment is a single block, for all of them. */
export const needsRest = (
  exercises: Identified[],
  blocks: ExerciseBlock[],
  isAssessment = false,
) =>
  blocks.every((b) => b.ids) &&
  (isAssessment
    ? exercises.length > 0
    : exercisesOf(REST_BLOCK, exercises, blocks).length > 0);
