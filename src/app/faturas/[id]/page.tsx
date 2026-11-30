"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import * as api from "@/features/invoices/api";
import { InvoiceActivity } from "@/features/invoices/components/invoice-activity";
import { InvoiceDocument } from "@/features/invoices/components/invoice-document";
import {
  InvoiceForm,
  liveTotalsInput,
} from "@/features/invoices/components/invoice-form";
import {
  StatusBadge,
  useDocumentCode,
} from "@/features/invoices/components/status-badge";
import { InvoicesShell, PageHeader } from "@/features/invoices/components/ui";
import { buildMailto, toPlainText } from "@/features/invoices/format";
import { useCanManage, useOwnerContracts } from "@/features/invoices/owner";
import {
  useBrand,
  useClients,
  useInvoice,
  useInvoiceMutation,
} from "@/features/invoices/queries";
import {
  canConvert,
  canEdit,
  canSetStatus,
  sendBlocker,
  toDocumentView,
} from "@/features/invoices/rules";
import {
  type InvoiceDraftValues,
  invoiceDraftSchema,
} from "@/features/invoices/schema";
import type { BrandProfile, Client, Invoice } from "@/features/invoices/types";

export default function InvoiceEditorPage() {
  return (
    <InvoicesShell>
      <InvoiceEditorLoader />
    </InvoicesShell>
  );
}

function InvoiceEditorLoader() {
  const t = useTranslations("invoices.editor");
  const { id } = useParams<{ id: string }>();
  const invoice = useInvoice(id);
  // Brand and clients belong to the document's owner, known only once it loads.
  const owner = invoice.data?.owner ?? "me";
  const brand = useBrand(owner, !!invoice.data);
  const clients = useClients(owner, !!invoice.data);

  if (invoice.isError) {
    return (
      <main className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/faturas" className="underline">
          {t("back")}
        </Link>
      </main>
    );
  }
  if (!invoice.data || !brand.data || !clients.data) {
    return <main className="px-4 py-10 md:px-8">{t("loading")}</main>;
  }
  // Keyed by id: the form is seeded once; refetches after autosave must not reset what is being typed.
  return (
    <InvoiceEditor
      key={invoice.data.id}
      invoice={invoice.data}
      brand={brand.data}
      clients={clients.data}
    />
  );
}

const draftOf = (i: Invoice): InvoiceDraftValues => ({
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

/** Prints only the document on an A4 sheet. */
const PRINT_A4 =
  "@media print { @page { size: A4; margin: 14mm; } [data-sonner-toaster] { display: none; } }";

type SaveState = "saved" | "pending" | "saving" | "invalid" | "error";

function InvoiceEditor({
  invoice,
  brand,
  clients,
}: {
  invoice: Invoice;
  brand: BrandProfile;
  clients: Client[];
}) {
  const t = useTranslations("invoices.editor");
  const tDoc = useTranslations("invoices.doc");
  const tErr = useTranslations("invoices.errors");
  const locale = useLocale();
  const router = useRouter();
  const documentCode = useDocumentCode();
  const editable = canEdit(invoice);
  const canManage = useCanManage(invoice.owner);
  const contracts = useOwnerContracts(invoice.owner);

  const form = useForm<InvoiceDraftValues>({
    resolver: zodResolver(invoiceDraftSchema),
    defaultValues: draftOf(invoice),
    mode: "onChange",
  });
  const values = useWatch({ control: form.control }) as InvoiceDraftValues;

  const [saveState, setSaveState] = useState<SaveState>("saved");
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

  // Autosave: debounce 800 ms, only valid drafts, only when something changed.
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
  }, [values, editable, saveDraft]);

  const onApiError = (e: unknown) =>
    toast.error(
      e instanceof api.InvoiceApiError ? tErr(e.code) : tErr("generic"),
    );

  const send = useInvoiceMutation(async () => {
    const parsed = invoiceDraftSchema.safeParse(form.getValues());
    if (!parsed.success) throw new api.InvoiceApiError("NOT_EDITABLE");
    // Flush the debounced save first so what is sent is what is on screen.
    await api.updateInvoice(invoice.id, parsed.data);
    return api.sendInvoice(invoice.id);
  });
  const duplicate = useInvoiceMutation(() => api.duplicateInvoice(invoice.id));
  const convert = useInvoiceMutation(() => api.convertQuote(invoice.id));
  const setStatus = useInvoiceMutation((s: "paid" | "void") =>
    api.setInvoiceStatus(invoice.id, s),
  );
  const remove = useInvoiceMutation(() => api.deleteInvoice(invoice.id));
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Live values while editing; stored (frozen) ones once sent.
  const liveInvoice: Invoice = editable
    ? { ...invoice, ...values, ...liveTotalsInput(values) }
    : invoice;
  const client = clients.find((c) => c.id === liveInvoice.clientId) ?? null;
  const view = toDocumentView(liveInvoice, brand, client);
  const blocker = sendBlocker(liveInvoice);
  const publicUrl = invoice.publicToken
    ? `${window.location.origin}/f/${invoice.publicToken}`
    : null;

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(done);
    } catch {
      toast.error(tErr("clipboard"));
    }
  };

  const code = documentCode(invoice.kind, invoice.number);
  const title = `${tDoc(invoice.kind)} ${code}`;

  return (
    <main className="px-4 py-10 md:px-8 print:p-0">
      <style>{PRINT_A4}</style>
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-3">
            <Link
              href="/faturas"
              className="hover:underline underline-offset-4"
            >
              {t("back")}
            </Link>
            <span>{code}</span>
            <StatusBadge invoice={invoice} />
            {editable && (
              <span className="normal-case tracking-normal" aria-live="polite">
                {t(`save.${saveState}`)}
              </span>
            )}
          </span>
        }
        title={values.projectName || tDoc("untitled")}
        actions={
          // Same mono uppercase CTA voice as /dashboard for every action.
          <div className="flex flex-wrap gap-2 [&>*]:rounded-xs [&>*]:font-mono [&>*]:text-xs [&>*]:uppercase [&>*]:tracking-wider">
            <Button
              variant="outline"
              onClick={() =>
                copy(
                  toPlainText(
                    view,
                    (k, v) => tDoc(k as never, v as never),
                    locale,
                  ),
                  t("copiedText"),
                )
              }
            >
              {t("copyText")}
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              {t("pdf")}
            </Button>
            {publicUrl && (
              <>
                <Button
                  variant="outline"
                  onClick={() => copy(publicUrl, t("copiedLink"))}
                >
                  {t("copyLink")}
                </Button>
                <a
                  className={buttonVariants({ variant: "outline" })}
                  href={buildMailto({
                    to: invoice.clientSnapshot?.email || undefined,
                    subject: `${title} · ${invoice.projectName}`,
                    body: t("mailBody", { title, link: publicUrl }),
                  })}
                >
                  {t("email")}
                </a>
              </>
            )}
            {!editable && (
              <Button
                variant="outline"
                disabled={duplicate.isPending}
                onClick={() =>
                  duplicate.mutate(undefined, {
                    onSuccess: (copyInv) =>
                      router.push(`/faturas/${copyInv.id}`),
                    onError: onApiError,
                  })
                }
              >
                {t("duplicate")}
              </Button>
            )}
            {canConvert(invoice) && canManage && (
              <Button
                disabled={convert.isPending}
                onClick={() =>
                  convert.mutate(undefined, {
                    onSuccess: (inv) => router.push(`/faturas/${inv.id}`),
                    onError: onApiError,
                  })
                }
              >
                {t("convert")}
              </Button>
            )}
            {canSetStatus(invoice, "paid") && canManage && (
              <Button
                disabled={setStatus.isPending}
                onClick={() =>
                  setStatus.mutate("paid", { onError: onApiError })
                }
              >
                {t("markPaid")}
              </Button>
            )}
            {canSetStatus(invoice, "void") &&
              invoice.status !== "draft" &&
              canManage && (
                <Button
                  variant="destructive"
                  disabled={setStatus.isPending}
                  onClick={() =>
                    setStatus.mutate("void", { onError: onApiError })
                  }
                >
                  {t("void")}
                </Button>
              )}
            {editable && (
              <>
                <Button
                  variant="destructive"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (!confirmDelete) return setConfirmDelete(true);
                    remove.mutate(undefined, {
                      onSuccess: () => router.replace("/faturas"),
                      onError: onApiError,
                    });
                  }}
                  onBlur={() => setConfirmDelete(false)}
                >
                  {confirmDelete ? t("confirmDelete") : t("delete")}
                </Button>
                <Button
                  disabled={
                    !canManage ||
                    !!blocker ||
                    saveState === "invalid" ||
                    send.isPending
                  }
                  title={canManage ? undefined : t("onlyManagers")}
                  onClick={() =>
                    send.mutate(undefined, {
                      onSuccess: () => toast.success(t("sent")),
                      onError: onApiError,
                    })
                  }
                >
                  {t("send")}
                </Button>
              </>
            )}
          </div>
        }
      />
      {editable && blocker && (
        <p className="-mt-6 mb-8 font-mono text-xs uppercase tracking-wider text-muted-foreground print:hidden">
          {t(`blocker.${blocker}`)}
        </p>
      )}

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="flex flex-col gap-6 print:hidden">
          {!editable && (
            <InvoiceActivity
              invoice={invoice}
              canManage={canManage}
              onError={onApiError}
            />
          )}
          <InvoiceForm
            form={form}
            kind={invoice.kind}
            clients={clients}
            defaultRateCents={brand.defaultHourlyRateCents}
            readOnly={!editable}
            contracts={contracts}
          />
        </div>
        {/* Desktop preview; also the only thing that prints. */}
        <div className="hidden xl:block print:block">
          <div className="mx-auto max-w-[42rem] xl:sticky xl:top-4">
            <InvoiceDocument view={view} />
          </div>
        </div>
      </div>

      <div className="fixed right-4 bottom-4 xl:hidden print:hidden">
        <Sheet>
          <SheetTrigger render={<Button>{t("viewDocument")}</Button>} />
          <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
            </SheetHeader>
            <div className="p-4">
              <InvoiceDocument view={view} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </main>
  );
}
