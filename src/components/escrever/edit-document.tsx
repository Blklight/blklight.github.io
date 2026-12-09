"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { DocumentEditor } from "@/components/escrever/document-editor";
import { useMyDocument } from "@/features/documents/queries";

// Rendered only for authenticated visitors: the document query must not run
// for an anonymous one (and the editor must not flash before the redirect).
/**
 * An existing document in the editor. Contracts open under /contracts and the
 * publisher's documents under /edit: a link to the other place is redirected.
 */
export function EditDocument({
  id,
  contract = false,
}: {
  id: string;
  contract?: boolean;
}) {
  const t = useTranslations("common");
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useMyDocument(id);
  const misplaced = !!data && (data.typeName === "contract") !== contract;

  useEffect(() => {
    if (!misplaced) return;
    router.replace(contract ? `/edit/${id}` : `/contracts/${id}/edit`);
  }, [misplaced, contract, id, router]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-foreground border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isError) {
    // The backend answers 404 with "Document not found" for both missing docs
    // and docs owned by someone else. Surface the real API message rather than
    // inventing a new one.
    const message =
      (error as { response?: { data?: { message?: string } } })?.response?.data
        ?.message ?? t("documentLoadError");
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-6 h-6 border-2 border-foreground border-t-transparent" />
        <p className="text-xs font-mono uppercase tracking-widest text-foreground/60">
          {message}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-xs font-mono uppercase tracking-widest border border-foreground/20 px-4 py-2 hover:border-accent/60 transition-colors cursor-pointer"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  if (!data || misplaced) return null;

  // Key by id so navigating between documents gets a fresh editor/design-store
  // session instead of reusing stale state.
  return <DocumentEditor key={data.id} initialValues={data} />;
}
