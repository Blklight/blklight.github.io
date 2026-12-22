import { apiClient, unwrap } from "@/lib/api-client";
import type {
  AuthorExercise,
  ExerciseInput,
  ExerciseSummary,
  SubmissionResult,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import type { ApiResponse } from "@/types/api.types";

/** Each exercise with `solved` for the session's profile; the document's author also gets the answers. */
export const getExercises = (documentId: string): Promise<ExerciseSummary[]> =>
  apiClient
    .get<ApiResponse<ExerciseSummary[]>>(
      `/api/v1/documents/${documentId}/exercises`,
    )
    .then(unwrap);

export const createExercise = (
  documentId: string,
  body: ExerciseInput,
): Promise<AuthorExercise> =>
  apiClient
    .post<ApiResponse<AuthorExercise>>(
      `/api/v1/documents/${documentId}/exercises`,
      body,
    )
    .then(unwrap);

export const updateExercise = (
  id: string,
  body: ExerciseInput,
): Promise<AuthorExercise> =>
  apiClient
    .patch<ApiResponse<AuthorExercise>>(`/api/v1/exercises/${id}`, body)
    .then(unwrap);

export const deleteExercise = (id: string) =>
  apiClient.delete(`/api/v1/exercises/${id}`);

export const reorderExercises = (documentId: string, ids: string[]) =>
  apiClient.patch(`/api/v1/documents/${documentId}/exercises/reorder`, { ids });

/** Takes back a practice marked as done. */
export const clearAnswer = (id: string) =>
  apiClient.delete(`/api/v1/exercises/${id}/submission`);

export const submitAnswer = (
  id: string,
  body: SubmitAnswerRequest,
): Promise<SubmissionResult> =>
  apiClient
    .post<ApiResponse<SubmissionResult>>(`/api/v1/exercises/${id}/submit`, body)
    .then(unwrap);
