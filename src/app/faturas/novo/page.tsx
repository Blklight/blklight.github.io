"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useRef } from "react";
import { toast } from "sonner";
import { RequireAuth } from "@/components/require-auth";
import { createInvoice } from "@/features/invoices/api";
import { useInvoiceOwnerStore } from "@/features/invoices/owner";
import { invoiceKeys } from "@/features/invoices/queries";

/** `/faturas/novo?kind=quote|invoice&name=...`: creates a draft and replaces itself with the editor. */
export default function NewInvoicePage() {
  return (
    <RequireAuth>
      <Suspense>
        <CreateDraft />
      </Suspense>
    </RequireAuth>
  );
}

function CreateDraft() {
  const t = useTranslations("invoices.editor");
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const owner = useInvoiceOwnerStore((s) => s.owner);
  // StrictMode runs the effect twice in dev; the ref keeps it to one draft.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const kind = params.get("kind") === "invoice" ? "invoice" : "quote";
    const projectName = (params.get("name") ?? "").slice(0, 120);
    createInvoice({ owner, kind, projectName })
      .then((inv) => {
        queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
        router.replace(`/faturas/${inv.id}`);
      })
      .catch(() => {
        toast.error(t("createError"));
        router.replace("/faturas");
      });
  }, [params, router, queryClient, t, owner]);

  return <main className="p-6">{t("creating")}</main>;
}
