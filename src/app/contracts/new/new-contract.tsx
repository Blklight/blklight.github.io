"use client";

import { DocumentEditor } from "@/components/escrever/document-editor";
import { ContractsGate } from "@/features/contracts/components/contracts-gate";
import { kindByType } from "@/features/documents/document-kinds";

export function NewContract() {
  return (
    <ContractsGate>
      <DocumentEditor kind={kindByType("contract")} />
    </ContractsGate>
  );
}
