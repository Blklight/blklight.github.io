import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { documentKeys } from "@/features/documents/queries";
import { refreshIfPublished } from "@/features/documents/refresh-if-published";
import { exercisesKey } from "@/features/tutorial/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import type { MyDocumentDetail } from "@/types/api.types";
import {
  type AssessmentStatus,
  type AttemptAnswer,
  getAssessment,
  getPassport,
  handInAttempt,
  setAssessment,
  setResultPublic,
} from "./api";
import type { GradedTutorial } from "./types";

const assessmentKey = (documentId: string) =>
  ["assessment", documentId] as const;
/** Its owner gets more than a visitor, so each side has its own copy. */
const passportKey = (username: string, signedIn: boolean | null) =>
  ["passport", username, signedIn] as const;

export const isConflict = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 409;

/** Needs a session. */
export const useAssessment = (documentId: string, enabled: boolean) =>
  useQuery({
    queryKey: assessmentKey(documentId),
    queryFn: () => getAssessment(documentId),
    enabled,
  });

export function useHandIn(documentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: AttemptAnswer[]) =>
      handInAttempt(documentId, answers),
    // Only when no answer came back: a refusal would be the same again.
    retry: (failures, error) =>
      failures < 1 && isAxiosError(error) && !error.response,
    onSuccess: (status) => {
      queryClient.setQueryData<AssessmentStatus>(
        assessmentKey(documentId),
        status,
      );
      void queryClient.invalidateQueries({ queryKey: ["passport"] });
    },
    // The author changed the questions, or it was handed in from somewhere else: show how things are now.
    onError: (error) =>
      isConflict(error)
        ? Promise.all([
            queryClient.invalidateQueries({
              queryKey: assessmentKey(documentId),
            }),
            queryClient.invalidateQueries({
              queryKey: exercisesKey(documentId),
            }),
          ])
        : undefined,
  });
}

/** The author's choice of making a tutorial worth a grade. */
export function useSetAssessment(documentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => setAssessment(documentId, enabled),
    onSuccess: (_, isAssessment) => {
      const queryKey = documentKeys.detail(documentId);
      queryClient.setQueryData<MyDocumentDetail>(
        queryKey,
        (doc) => doc && { ...doc, isAssessment },
      );
      return refreshIfPublished(queryClient.getQueryData(queryKey));
    },
  });
}

export function usePassport(username: string) {
  const signedIn = useSignedIn();
  return useQuery({
    queryKey: passportKey(username, signedIn),
    queryFn: () => getPassport(username),
    enabled: signedIn !== null,
    retry: false,
  });
}

export function useSetResultPublic(username: string) {
  const queryClient = useQueryClient();
  const queryKey = passportKey(username, true);
  return useMutation({
    mutationFn: ({
      documentId,
      isPublic,
    }: {
      documentId: string;
      isPublic: boolean;
    }) => setResultPublic(documentId, isPublic),
    onMutate: async ({ documentId, isPublic }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<GradedTutorial[]>(queryKey, (items) =>
        items?.map((item) =>
          item.documentId === documentId && item.own
            ? { ...item, own: { ...item.own, isPublic } }
            : item,
        ),
      );
    },
    onError: () => queryClient.invalidateQueries({ queryKey }),
  });
}
