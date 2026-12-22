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
  ...reader
}: Omit<
  ComponentProps<typeof TutorialReader>,
  "exercises" | "onSubmit" | "onClear" | "signInHref"
> & {
  path: string;
  exercises: ExerciseSummary[] | undefined;
}) {
  return (
    <TutorialReader
      {...reader}
      {...useTutorialExercises(documentId, path, exercises)}
      documentId={documentId}
    />
  );
}
