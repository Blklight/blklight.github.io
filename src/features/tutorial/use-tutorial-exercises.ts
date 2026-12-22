import { useMemo } from "react";
import { useAssessment } from "@/features/assessment/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import type {
  ExerciseSummary,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import { playable } from "./draft";
import { useAnswerActions, useExercises } from "./queries";

/** A published tutorial's exercises for its reader: they come with the document, and with a session also what was solved. */
export function useTutorialExercises(
  documentId: string,
  /** The reader's address, to come back to after signing in. */
  path: string,
  exercises: ExerciseSummary[] | undefined,
  /** Worth a grade: only its questions are shown, and they are answered all at once. */
  isAssessment = false,
) {
  const signedIn = useSignedIn();
  const { data } = useExercises(documentId, signedIn === true);
  const status = useAssessment(documentId, isAssessment && signedIn === true);
  const { submit, clear } = useAnswerActions(documentId);
  return {
    exercises: useMemo(
      () =>
        playable(data ?? exercises).filter(
          (e) => !isAssessment || e.type === "quiz",
        ),
      [data, exercises, isAssessment],
    ),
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
