import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ExerciseInput,
  ExerciseSummary,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import {
  createExercise,
  deleteExercise,
  getExercises,
  reorderExercises,
  submitAnswer,
  updateExercise,
} from "./api";

const exercisesKey = (documentId: string) => ["exercises", documentId] as const;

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
  const onSuccess = () =>
    queryClient.invalidateQueries({ queryKey: exercisesKey(documentId) });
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

export function useSubmitAnswer(documentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: SubmitAnswerRequest }) =>
      submitAnswer(id, answer),
    onSuccess: ({ isCorrect }, { id }) => {
      if (!isCorrect) return;
      queryClient.setQueryData<ExerciseSummary[]>(
        exercisesKey(documentId),
        (list) => list?.map((e) => (e.id === id ? { ...e, solved: true } : e)),
      );
      // Solved, it comes with its answer, to be read again later.
      void queryClient.invalidateQueries({
        queryKey: exercisesKey(documentId),
      });
    },
  });
}
