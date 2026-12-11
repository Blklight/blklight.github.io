import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { saveContractFields } from "@/features/contracts/api";
import { contractFromInvoice } from "@/features/contracts/from-invoice";
import { createDocument } from "@/features/documents/api";
import * as api from "./api";
import { useInvoiceMutation } from "./queries";
import { type InvoiceDraftValues, invoiceDraftSchema } from "./schema";
import type { BrandProfile, Client, Invoice } from "./types";

export type SaveState = "saved" | "pending" | "saving" | "invalid" | "error";

export const draftOf = (i: Invoice): InvoiceDraftValues => ({
  clientId: i.clientId,
  projectName: i.projectName,
  description: i.description,
  contingencyPct: i.contingencyPct,
  discountType: i.discountType,
  discountValue: i.discountValue,
  taxLabel: i.taxLabel,
  taxPct: i.taxPct,
  taxMode: i.taxMode,
  hoursPerDay: i.hoursPerDay,
  currency: i.currency,
  issueDate: i.issueDate,
  dueDate: i.dueDate,
  validUntil: i.validUntil,
  terms: i.terms,
  notes: i.notes,
  items: i.items,
  contractDocumentId: i.contractDocumentId,
  contractTitle: i.contractTitle,
});

/** Autosave: debounce 800 ms, only valid drafts, only when something changed. */
export function useInvoiceAutosave(
  invoice: Invoice,
  values: InvoiceDraftValues,
  editable: boolean,
) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [retry, setRetry] = useState(0);
  // A fresh draft may be invalid (empty project name): safeParse, never throw while rendering.
  const [initialJson] = useState(() => {
    const parsed = invoiceDraftSchema.safeParse(draftOf(invoice));
    return parsed.success ? JSON.stringify(parsed.data) : "";
  });
  const lastSaved = useRef(initialJson);
  const save = useInvoiceMutation((draft: InvoiceDraftValues) =>
    api.updateInvoice(invoice.id, draft),
  );
  const { mutate: saveDraft } = save;

  // biome-ignore lint/correctness/useExhaustiveDependencies: bumping `retry` re-runs a failed save
  useEffect(() => {
    if (!editable) return;
    const parsed = invoiceDraftSchema.safeParse(values);
    if (!parsed.success) {
      setSaveState("invalid");
      return;
    }
    const json = JSON.stringify(parsed.data);
    if (json === lastSaved.current) {
      setSaveState("saved");
      return;
    }
    setSaveState("pending");
    const timer = setTimeout(() => {
      setSaveState("saving");
      saveDraft(parsed.data, {
        onSuccess: () => {
          lastSaved.current = json;
          setSaveState("saved");
        },
        onError: () => setSaveState("error"),
      });
    }, 800);
    return () => clearTimeout(timer);
  }, [values, editable, saveDraft, retry]);

  return { saveState, retrySave: () => setRetry((n) => n + 1) };
}

/** Creates a contract draft from the invoice, links it and returns its id. */
export function useGenerateContract(
  invoice: Invoice,
  brand: BrandProfile,
  clients: Client[],
  form: UseFormReturn<InvoiceDraftValues>,
) {
  const locale = useLocale();
  const tFrom = useTranslations("contracts.fromInvoice");
  return useInvoiceMutation(async () => {
    const current = { ...invoice, ...form.getValues() };
    const picked = clients.find((c) => c.id === current.clientId) ?? null;
    const draft = contractFromInvoice(
      current,
      brand,
      picked,
      (k, v) => tFrom(k as never, v as never),
      locale,
    );
    const doc = await createDocument({
      title: draft.title,
      type: "contract",
      content: draft.content as Record<string, unknown>,
      organizationId: invoice.owner === "me" ? null : invoice.owner.slice(4),
    });
    await saveContractFields(doc.id, draft.fields);
    form.setValue("contractDocumentId", doc.id, { shouldDirty: true });
    form.setValue("contractTitle", doc.title, { shouldDirty: true });
    // Link before leaving: the debounced autosave would not run after navigation.
    const parsed = invoiceDraftSchema.safeParse(form.getValues());
    if (parsed.success) await api.updateInvoice(invoice.id, parsed.data);
    return doc.id;
  });
}
