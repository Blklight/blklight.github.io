import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";

export interface PollResult {
  pollId: string;
  closed: boolean;
  /** People, not options picked. */
  totalVotes: number;
  /** The options this reader voted for. */
  myVote: string[];
  /** Votes by option; null while this reader may not see them. */
  counts: Record<string, number> | null;
}

export const getPolls = (documentId: string): Promise<PollResult[]> =>
  apiClient
    .get<ApiResponse<PollResult[]>>(`/api/v1/documents/${documentId}/polls`)
    .then(unwrap);

export const votePoll = (
  documentId: string,
  pollId: string,
  optionIds: string[],
): Promise<PollResult> =>
  apiClient
    .put<ApiResponse<PollResult>>(
      `/api/v1/documents/${documentId}/polls/${pollId}/vote`,
      { optionIds },
    )
    .then(unwrap);
