import { useEffect, useState } from "react";
import { useContract } from "@/features/contracts/queries";
import type { Party } from "@/features/contracts/types";
import { NO_PARTIES } from "./design-config";

/** Contract parties for the signature areas: the panel's unsaved edits win until saved data arrives. */
export function useContractParties(documentId: string | undefined) {
  const contract = useContract(documentId);
  const [draftParties, setDraftParties] = useState<Party[] | null>(null);
  useEffect(() => {
    if (contract.data) setDraftParties(null);
  }, [contract.data]);
  return {
    draftParties,
    setDraftParties,
    contractParties:
      draftParties ?? contract.data?.fields.parties ?? NO_PARTIES,
  };
}
