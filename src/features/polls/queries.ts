import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSignedIn } from "@/hooks/use-signed-in";
import { getPolls, type PollResult, votePoll } from "./api";

/** One request for all of a document's polls. What comes back depends on who asks, so each side has its own copy. */
const pollsKey = (documentId: string, signedIn: boolean | null) =>
  ["polls", documentId, signedIn] as const;

export function usePolls(documentId: string | undefined) {
  const signedIn = useSignedIn();
  return useQuery({
    queryKey: pollsKey(documentId ?? "", signedIn),
    queryFn: () => getPolls(documentId ?? ""),
    enabled: !!documentId && signedIn !== null,
  });
}

export function useVote(documentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pollId,
      optionIds,
    }: {
      pollId: string;
      optionIds: string[];
    }) => votePoll(documentId, pollId, optionIds),
    onSuccess: async (result) => {
      const queryKey = pollsKey(documentId, true);
      // An answer asked for before the vote must not land over it.
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<PollResult[]>(queryKey, (polls) =>
        polls?.map((p) => (p.pollId === result.pollId ? result : p)),
      );
    },
    // The author may have closed or changed the poll since it was read.
    onError: () =>
      queryClient.invalidateQueries({ queryKey: pollsKey(documentId, true) }),
  });
}
