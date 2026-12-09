"use client";

import { useParams } from "next/navigation";
import { EditDocument } from "@/components/escrever/edit-document";
import { ContractsGate } from "@/features/contracts/components/contracts-gate";

export function EditContract() {
  const { id } = useParams<{ id: string }>();
  return (
    <ContractsGate>
      <EditDocument id={id} contract />
    </ContractsGate>
  );
}
