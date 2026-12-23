import { useMemo } from "react";
import { useAssessment } from "@/features/assessment/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import type {
  ExerciseSummary,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import { type ExerciseBlock, inTextOrder } from "./blocks";
import { playable } from "./draft";
import { useAnswerActions, useExercises } from "./queries";

/** A published tutorial's exercises for its reader: they come with the document, and with a session also what was solved. */
export function useTutorialExercises(
  documentId: string,
  /** The reader's address, to come back to after signing in. */
  path: string,
  exercises: ExerciseSummary[] | undefined,
  /** Worth a grade: only its questions are shown, and they are answered all at once. */
  isAssessment: boolean | undefined,
  /** The blocks in the text, in its order. */
  blocks: ExerciseBlock[],
) {
  const signedIn = useSignedIn();
  const { data } = useExercises(documentId, signedIn === true);
  const status = useAssessment(documentId, !!isAssessment && signedIn === true);
  const { submit, clear } = useAnswerActions(documentId);
  return {
    exercises: useMemo(
      () =>
        inTextOrder(
          playable(data ?? exercises).filter(
            (e) => !isAssessment || e.type === "quiz",
          ),
          blocks,
        ),
      [data, exercises, isAssessment, blocks],
    ),
    // An assessment is one thing, handed in at once: its questions are not split.
    blocks: isAssessment ? blocks.filter((b) => !b.ids) : blocks,
    assessment: isAssessment
      ? { documentId, percent: status.data?.result?.percent ?? null }
      : undefined,
    onSubmit: (id: string, answer: SubmitAnswerRequest) =>
      submit.mutateAsync({ id, answer }),
    onClear: (id: string) => clear.mutateAsync(id),
    signInHref:
      signedIn === false ? `/auth?next=${encodeURIComponent(path)}` : undefined,
  };
}
