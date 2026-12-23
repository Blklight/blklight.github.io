"use client";

import type { ComponentProps } from "react";
import type { ExerciseBlock } from "@/features/tutorial/blocks";
import { useTutorialExercises } from "@/features/tutorial/use-tutorial-exercises";
import type { ExerciseSummary } from "@/types/api/exercises";
import { TutorialReader } from "./tutorial-reader";

/** A published tutorial on its own page. */
export function TutorialDocument({
  documentId,
  path,
  exercises,
  isAssessment,
  blocks,
  ...reader
}: Omit<
  ComponentProps<typeof TutorialReader>,
  "exercises" | "blocks" | "onSubmit" | "onClear" | "signInHref" | "assessment"
> & {
  path: string;
  exercises: ExerciseSummary[] | undefined;
  isAssessment?: boolean;
  blocks: ExerciseBlock[];
}) {
  return (
    <TutorialReader
      {...reader}
      {...useTutorialExercises(
        documentId,
        path,
        exercises,
        isAssessment,
        blocks,
      )}
      documentId={documentId}
    />
  );
}
