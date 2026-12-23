import type { ExerciseSummary } from "@/types/api/exercises";

type Ordered = Pick<ExerciseSummary, "id" | "type">;

/** The exercises with a block in a document's saved text, in the text's order. */
export function placedInContent(
  content: Record<string, unknown> | null,
): string[] {
  const nodes = Array.isArray(content?.content) ? content.content : [];
  return nodes.flatMap((node) =>
    node?.type === "exercises" && node.attrs?.exerciseId
      ? [node.attrs.exerciseId as string]
      : [],
  );
}

/**
 * The order of a tutorial's exercises everywhere: as their blocks come in the text, then the ones without a block,
 * as the author listed them. Graded, the practices go last: readers do not get them, so they take no number.
 */
export function inTextOrder<T extends Ordered>(
  exercises: T[],
  placed: (string | null)[],
  graded = false,
): T[] {
  const rank = ({ id, type }: T) => {
    const at = placed.indexOf(id);
    return (
      (at < 0 ? placed.length : at) +
      (graded && type !== "quiz" ? placed.length + 1 : 0)
    );
  };
  return exercises.toSorted((a, b) => rank(a) - rank(b));
}

/** Whether two neighbors may trade places in the list: the text decides for the ones with a block in it. */
export const canSwap = (
  a: Ordered | undefined,
  b: Ordered | undefined,
  placed: (string | null)[],
  graded = false,
) =>
  !!a &&
  !!b &&
  !placed.includes(a.id) &&
  !placed.includes(b.id) &&
  (!graded || (a.type === "quiz") === (b.type === "quiz"));
