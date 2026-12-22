import { useMemo } from "react";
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
) {
  const signedIn = useSignedIn();
  const { data } = useExercises(documentId, signedIn === true);
  const { submit, clear } = useAnswerActions(documentId);
  return {
    exercises: useMemo(() => playable(data ?? exercises), [data, exercises]),
    onSubmit: (id: string, answer: SubmitAnswerRequest) =>
      submit.mutateAsync({ id, answer }),
    onClear: (id: string) => clear.mutateAsync(id),
    signInHref:
      signedIn === false ? `/auth?next=${encodeURIComponent(path)}` : undefined,
  };
}
