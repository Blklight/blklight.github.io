"use client";

import type { ComponentProps } from "react";
import { useTutorialExercises } from "@/features/tutorial/use-tutorial-exercises";
import type { ExerciseSummary } from "@/types/api/exercises";
import { TutorialReader } from "./tutorial-reader";

/** A published tutorial on its own page. */
export function TutorialDocument({
  documentId,
  path,
  exercises,
  isAssessment,
  ...reader
}: Omit<
  ComponentProps<typeof TutorialReader>,
  "exercises" | "onSubmit" | "onClear" | "signInHref" | "assessment"
> & {
  path: string;
  exercises: ExerciseSummary[] | undefined;
  isAssessment?: boolean;
}) {
  return (
    <TutorialReader
      {...reader}
      {...useTutorialExercises(documentId, path, exercises, isAssessment)}
      documentId={documentId}
    />
  );
}
