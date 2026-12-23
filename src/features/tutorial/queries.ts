import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { documentKeys } from "@/features/documents/queries";
import { refreshIfPublished } from "@/features/documents/refresh-if-published";
import type {
  ExerciseInput,
  ExerciseSummary,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import type { MyDocumentDetail } from "@/types/api.types";
import {
  clearAnswer,
  createExercise,
  deleteExercise,
  getExercises,
  reorderExercises,
  submitAnswer,
  updateExercise,
} from "./api";

export const exercisesKey = (documentId: string) =>
  ["exercises", documentId] as const;

/** Needs a session; a visitor reads the list that came with the public document. */
export const useExercises = (documentId: string, enabled = true) =>
  useQuery({
    queryKey: exercisesKey(documentId),
    queryFn: () => getExercises(documentId),
    enabled,
  });

/** The author's changes. Each one resolves once the list is up to date, so the form closes over the new list. */
export function useExerciseActions(documentId: string) {
  const queryClient = useQueryClient();
  const onSuccess = () => {
    // The public page carries the exercises too.
    void refreshIfPublished(
      queryClient.getQueryData<MyDocumentDetail>(
        documentKeys.detail(documentId),
      ),
    );
    return queryClient.invalidateQueries({
      queryKey: exercisesKey(documentId),
    });
  };
  const create = useMutation({
    mutationFn: (input: ExerciseInput) => createExercise(documentId, input),
    onSuccess,
  });
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExerciseInput }) =>
      updateExercise(id, input),
    onSuccess,
  });
  const remove = useMutation({ mutationFn: deleteExercise, onSuccess });
  const reorder = useMutation({
    mutationFn: (ids: string[]) => reorderExercises(documentId, ids),
    onSuccess,
  });
  return { create, update, remove, reorder };
}

export function useAnswerActions(documentId: string) {
  const queryClient = useQueryClient();
  const setSolved = (id: string, solved: boolean) => {
    queryClient.setQueryData<ExerciseSummary[]>(
      exercisesKey(documentId),
      (list) => list?.map((e) => (e.id === id ? { ...e, solved } : e)),
    );
    // Solved, a quiz comes with its answer, to be read again later.
    void queryClient.invalidateQueries({ queryKey: exercisesKey(documentId) });
  };
  const submit = useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: SubmitAnswerRequest }) =>
      submitAnswer(id, answer),
    onSuccess: ({ isCorrect }, { id }) => {
      if (isCorrect) setSolved(id, true);
    },
  });
  const clear = useMutation({
    mutationFn: clearAnswer,
    onSuccess: (_, id) => setSolved(id, false),
  });
  return { submit, clear };
}
