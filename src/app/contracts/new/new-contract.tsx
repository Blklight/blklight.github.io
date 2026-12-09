"use client";

import { DocumentEditor } from "@/components/escrever/document-editor";
import { kindByType } from "@/features/documents/document-kinds";

export function NewContract() {
  return <DocumentEditor kind={kindByType("contract")} />;
}
