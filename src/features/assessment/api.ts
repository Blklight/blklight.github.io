import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import type { GradedTutorial } from "./types";

type Entry = Omit<GradedTutorial, "author" | "href"> & {
  author: { username: string; displayName: string | null } | null;
  /** Null when the tutorial can no longer be read. */
  slug: string | null;
};

interface StatusResponse {
  isAuthor: boolean;
  questions: number;
  minQuestions: number;
  /** When it can be taken again; null when it can be taken now. */
  retryAt: string | null;
  result: Entry | null;
}

export type AssessmentStatus = Omit<StatusResponse, "result"> & {
  result: GradedTutorial | null;
};

/** The text of the option picked, by question; null when left blank. */
export type AttemptAnswer = { exerciseId: string; answer: string | null };

const toGraded = ({ slug, author, ...entry }: Entry): GradedTutorial => ({
  ...entry,
  author: author && {
    username: author.username,
    name: author.displayName || author.username,
  },
  href: slug && author && `/${author.username}/${slug}`,
});

const toStatus = <T extends StatusResponse>({ result, ...status }: T) => ({
  ...status,
  result: result && toGraded(result),
});

export const getAssessment = (documentId: string): Promise<AssessmentStatus> =>
  apiClient
    .get<ApiResponse<StatusResponse>>(
      `/api/v1/documents/${documentId}/assessment`,
    )
    .then(unwrap)
    .then(toStatus);

/** The status after it is by the best attempt; `attempt` is the one just handed in. */
export const handInAttempt = (documentId: string, answers: AttemptAnswer[]) =>
  apiClient
    .post<ApiResponse<StatusResponse & { attempt: { percent: number } }>>(
      `/api/v1/documents/${documentId}/assessment/attempts`,
      { answers },
    )
    .then(unwrap)
    .then(toStatus);

export const setAssessment = (documentId: string, enabled: boolean) =>
  apiClient.put(`/api/v1/documents/${documentId}/assessment`, { enabled });

export const getPassport = (username: string): Promise<GradedTutorial[]> =>
  apiClient
    .get<ApiResponse<Entry[]>>(
      `/api/v1/profiles/${encodeURIComponent(username)}/passport`,
    )
    .then(unwrap)
    .then((entries) => entries.map(toGraded));

export const setResultPublic = (documentId: string, isPublic: boolean) =>
  apiClient.patch(`/api/v1/passport/${documentId}`, { isPublic });
