"use client";

import { type ComponentProps, useMemo } from "react";
import { playable } from "@/features/tutorial/draft";
import { useExercises, useSubmitAnswer } from "@/features/tutorial/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import type { ExerciseSummary } from "@/types/api/exercises";
import { TutorialReader } from "./tutorial-reader";

/** A published tutorial: its exercises come with the page, and with a session also what the reader solved. */
export function TutorialDocument({
  documentId,
  path,
  exercises,
  ...reader
}: Omit<
  ComponentProps<typeof TutorialReader>,
  "exercises" | "onSubmit" | "signInHref"
> & {
  /** The page's own address, to come back to after signing in. */
  path: string;
  exercises: ExerciseSummary[] | undefined;
}) {
  const signedIn = useSignedIn();
  const { data } = useExercises(documentId, signedIn === true);
  const submit = useSubmitAnswer(documentId);
  const list = useMemo(() => playable(data ?? exercises), [data, exercises]);

  return (
    <TutorialReader
      {...reader}
      documentId={documentId}
      exercises={list}
      onSubmit={async (id, answer) =>
        (await submit.mutateAsync({ id, answer })).isCorrect
      }
      signInHref={
        signedIn === false
          ? `/auth?next=${encodeURIComponent(path)}`
          : undefined
      }
    />
  );
}
