import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";
import type { Contract } from "./types";

export const contractKeys = {
  all: ["contracts"] as const,
  list: () => [...contractKeys.all, "list"] as const,
  toSign: () => [...contractKeys.all, "to-sign"] as const,
  detail: (documentId: string) =>
    [...contractKeys.all, "detail", documentId] as const,
};

export const useContracts = (enabled = true) =>
  useQuery({
    queryKey: contractKeys.list(),
    queryFn: api.listContracts,
    enabled,
  });

export const useContractsToSign = () =>
  useQuery({
    queryKey: contractKeys.toSign(),
    queryFn: api.listContractsToSign,
  });

export const useContract = (documentId: string | undefined) =>
  useQuery({
    queryKey: contractKeys.detail(documentId ?? ""),
    queryFn: () => api.getContract(documentId as string),
    enabled: !!documentId,
  });

/** Every owner write returns the contract: seed its detail and refresh the list. */
export function useContractMutation<V>(
  mutationFn: (vars: V) => Promise<Contract>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (contract) => {
      queryClient.setQueryData(
        contractKeys.detail(contract.documentId),
        contract,
      );
      queryClient.invalidateQueries({ queryKey: contractKeys.list() });
    },
  });
}
