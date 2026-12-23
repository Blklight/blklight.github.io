import {
  type DocumentHeading,
  documentHeadings,
} from "@/features/documents/document-read";
import type { ExerciseSummary } from "@/types/api/exercises";
import {
  blockAnchor,
  blocksInContent,
  type ExerciseBlock,
  exercisesOf,
  needsRest,
  REST_BLOCK,
} from "./blocks";
import { playable } from "./draft";

/** A line of a tutorial's contents: a heading, or a block of exercises. */
export type OutlineEntry = DocumentHeading & {
  kind?: "exercises" | "assessment";
};

/** The headings and the exercise blocks the reader prints (`PracticeBlock`, `PracticeEnd`), in the text's order. */
export function tutorialOutline(
  content: Record<string, unknown> | null,
  exercises: ExerciseSummary[] | undefined,
  isAssessment = false,
): OutlineEntry[] {
  const headings = documentHeadings(content);
  const top = Math.min(
    ...headings.map((h) => h.level),
    3,
  ) as DocumentHeading["level"];
  const all = blocksInContent(content);
  const blocks = isAssessment ? all.filter((b) => !b.ids) : all;
  const shown = playable(exercises).filter(
    (e) => !isAssessment || e.type === "quiz",
  );
  const outline: OutlineEntry[] = [];
  const add = (block: ExerciseBlock, level: DocumentHeading["level"]) => {
    const id = blockAnchor(block);
    const count = isAssessment
      ? shown.length
      : exercisesOf(block, shown, blocks).length;
    if (count === 0 || outline.some((entry) => entry.id === id)) return;
    outline.push({
      id,
      level,
      text: isAssessment ? "" : block.title,
      kind: isAssessment ? "assessment" : "exercises",
    });
  };

  let next = 0;
  let level = top;
  for (const node of Array.isArray(content?.content) ? content.content : []) {
    if (node?.type === "exercises") {
      for (const block of blocksInContent({ content: [node] }))
        if (blocks.some((b) => b.key === block.key)) add(block, level);
      continue;
    }
    // Ids are unique in the whole text, so they come from its own list.
    for (const _ of documentHeadings(node)) {
      const heading = headings[next++];
      outline.push(heading);
      level = Math.min(heading.level + 1, 3) as DocumentHeading["level"];
    }
  }
  if (needsRest(shown, blocks, isAssessment)) add(REST_BLOCK, top);
  return outline;
}
