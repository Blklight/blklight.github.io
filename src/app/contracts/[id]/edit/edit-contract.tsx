"use client";

import { useParams } from "next/navigation";
import { EditDocument } from "@/components/escrever/edit-document";

export function EditContract() {
  const { id } = useParams<{ id: string }>();
  return <EditDocument id={id} contract />;
}
