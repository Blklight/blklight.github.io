"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { DocumentEditor } from "@/components/escrever/document-editor";
import { RequireAuth } from "@/components/require-auth";
import { kindBySlug } from "@/features/documents/document-kinds";

export default function WriteTypePage() {
  const { type } = useParams<{ type: string }>();
  const router = useRouter();
  const kind = kindBySlug(type);

  useEffect(() => {
    // Not a type: an old /write/<id> link, now served by /edit/<id>.
    if (!kind) router.replace(`/edit/${type}`);
  }, [kind, type, router]);

  if (!kind) return null;
  return (
    <RequireAuth>
      <DocumentEditor key={kind.slug} kind={kind} />
    </RequireAuth>
  );
}
