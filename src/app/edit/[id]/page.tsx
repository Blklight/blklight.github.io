"use client";

import { useParams } from "next/navigation";
import { EditDocument } from "@/components/escrever/edit-document";
import { RequireAuth } from "@/components/require-auth";

export default function EscreverDocumentPage() {
  return (
    <RequireAuth>
      <EditById />
    </RequireAuth>
  );
}

// Rendered only for authenticated visitors, so the URL is read after the auth gate.
function EditById() {
  const { id } = useParams<{ id: string }>();
  return <EditDocument id={id} />;
}
