"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useHasApp } from "@/features/apps/queries";
import { saveContractFields } from "@/features/contracts/api";
import { contractFromInvoice } from "@/features/contracts/from-invoice";
import { createDocument } from "@/features/documents/api";
import * as api from "@/features/invoices/api";
import {
  ConfirmDialog,
  type ConfirmKind,
} from "@/features/invoices/components/confirm-dialog";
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
import {
  ActionStatus,
  CTA,
  InvoicesShell,
  PageHeader,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
} from "@/features/invoices/components/ui";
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
import { cn } from "@/lib/utils";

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
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/invoices" className="underline">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!invoice.data || !brand.data || !clients.data) {
    return <div className="px-4 py-10 md:px-8">{t("loading")}</div>;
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
  "@media print { @page { size: A4; margin: 0; } html { background: #fff !important; } body, .main-background { background: transparent !important; } .main-background { padding: 0 !important; min-height: 0 !important; } [data-sonner-toaster] { display: none; } }";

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
  const contractsApp = useHasApp("contracts") === true;

  const form = useForm<InvoiceDraftValues>({
    resolver: zodResolver(invoiceDraftSchema),
    defaultValues: draftOf(invoice),
    mode: "onChange",
  });
  const values = useWatch({ control: form.control }) as InvoiceDraftValues;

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

  // Autosave: debounce 800 ms, only valid drafts, only when something changed.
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

  const [status, announce] = useActionStatus();
  const onApiError = (e: unknown) =>
    announce(
      e instanceof api.InvoiceApiError ? tErr(e.code) : tErr("generic"),
      "error",
    );

  const send = useInvoiceMutation(async () => {
    const parsed = invoiceDraftSchema.safeParse(form.getValues());
    if (!parsed.success) {
      void form.trigger();
      throw new api.InvoiceApiError("INVALID_DRAFT");
    }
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
  const tFrom = useTranslations("contracts.fromInvoice");
  const generateContract = useInvoiceMutation(async () => {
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
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);

  // Live values while editing; stored (frozen) ones once sent.
  const liveInvoice: Invoice = editable
    ? { ...invoice, ...values, ...liveTotalsInput(values) }
    : invoice;
  const client = clients.find((c) => c.id === liveInvoice.clientId) ?? null;
  const view = toDocumentView(liveInvoice, brand, client);
  // The API only needs client and items; the brand name keeps "SUA MARCA" off the client's copy.
  const blocker =
    sendBlocker(liveInvoice) ?? (brand.businessName.trim() ? null : "brand");
  const publicUrl = invoice.publicToken
    ? `${window.location.origin}/f/${invoice.publicToken}`
    : null;

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(done);
    } catch {
      announce(tErr("clipboard"), "error");
    }
  };

  const code = documentCode(invoice.kind, invoice.number);
  const title = `${tDoc(invoice.kind)} ${code}`;
  const pageTitle = `${values.projectName || tDoc("untitled")} · ${code} · Blklight`;
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);
  const mailto = publicUrl
    ? buildMailto({
        to: invoice.clientSnapshot?.email || undefined,
        subject: `${title} · ${invoice.projectName}`,
        body: t("mailBody", { title, link: publicUrl }),
      })
    : null;
  const canVoid =
    canSetStatus(invoice, "void") && invoice.status !== "draft" && canManage;

  const onConfirm = (kind: ConfirmKind) => {
    const done = { onSuccess: () => setConfirm(null), onError: onApiError };
    if (kind === "send") {
      send.mutate(undefined, {
        ...done,
        onSuccess: () => {
          setConfirm(null);
          announce(t("sent"));
        },
      });
    } else if (kind === "delete") {
      remove.mutate(undefined, {
        ...done,
        onSuccess: () => router.replace("/invoices"),
      });
    } else if (kind === "paid" || kind === "void") {
      setStatus.mutate(kind, done);
    }
  };

  // One primary per state: draft → link, approved quote → invoice, open invoice → paid.
  const primary = editable ? (
    <button
      type="button"
      data-primary
      className={PRIMARY}
      disabled={
        !canManage || !!blocker || saveState === "invalid" || send.isPending
      }
      title={canManage ? undefined : t("onlyManagers")}
      onClick={() => setConfirm("send")}
    >
      {t("send")}
      <PrimaryArrow />
    </button>
  ) : canConvert(invoice) && canManage ? (
    <button
      type="button"
      data-primary
      className={PRIMARY}
      disabled={convert.isPending}
      onClick={() =>
        convert.mutate(undefined, {
          onSuccess: (inv) => router.push(`/invoices/${inv.id}`),
          onError: onApiError,
        })
      }
    >
      {t("convert")}
      <PrimaryArrow />
    </button>
  ) : canSetStatus(invoice, "paid") && canManage ? (
    <button
      type="button"
      data-primary
      className={PRIMARY}
      disabled={setStatus.isPending}
      onClick={() => setConfirm("paid")}
    >
      {t("markPaid")}
      <PrimaryArrow />
    </button>
  ) : null;

  const outline = cn(buttonVariants({ variant: "outline" }), CTA, "h-10");

  return (
    <div
      className={cn(
        "px-4 py-10 md:px-8 print:p-0",
        editable && "pb-24 xl:pb-10",
      )}
    >
      <style>{PRINT_A4}</style>
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-3">
            <Link
              href="/invoices"
              className="hover:underline underline-offset-4"
            >
              {t("back")}
            </Link>
            <span>{code}</span>
            <StatusBadge invoice={invoice} />
            {editable && (
              <span className="flex items-center gap-2 normal-case tracking-normal">
                <span aria-live="polite">{t(`save.${saveState}`)}</span>
                {saveState === "error" && (
                  <button
                    type="button"
                    className="underline underline-offset-4 hover:text-foreground"
                    onClick={() => setRetry((n) => n + 1)}
                  >
                    {t("retry")}
                  </button>
                )}
              </span>
            )}
          </span>
        }
        title={values.projectName || tDoc("untitled")}
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger className={outline}>
                <MoreHorizontal className="size-4" aria-hidden />
                {t("more")}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuItem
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
                </DropdownMenuItem>
                {mailto && (
                  <DropdownMenuItem
                    onClick={() => {
                      window.location.href = mailto;
                    }}
                  >
                    {t("email")}
                  </DropdownMenuItem>
                )}
                {!editable && (
                  <DropdownMenuItem
                    disabled={duplicate.isPending}
                    onClick={() =>
                      duplicate.mutate(undefined, {
                        onSuccess: (copyInv) =>
                          router.push(`/invoices/${copyInv.id}`),
                        onError: onApiError,
                      })
                    }
                  >
                    {t("duplicate")}
                  </DropdownMenuItem>
                )}
                {(editable || canVoid) && <DropdownMenuSeparator />}
                {editable && (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setConfirm("delete")}
                  >
                    {t("delete")}
                  </DropdownMenuItem>
                )}
                {canVoid && (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setConfirm("void")}
                  >
                    {t("void")}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              type="button"
              className={outline}
              onClick={() => window.print()}
            >
              {t("pdf")}
            </button>
            {publicUrl && (
              <button
                type="button"
                className={outline}
                onClick={() => copy(publicUrl, t("copiedLink"))}
              >
                {t("copyLink")}
              </button>
            )}
            {primary}
          </>
        }
      />
      <div className="-mt-6 mb-8 flex flex-col gap-1 print:hidden">
        {editable && blocker && (
          <p className="text-sm text-muted-foreground">
            {t(`blocker.${blocker}`)}
          </p>
        )}
        <ActionStatus status={status} />
      </div>

      <ConfirmDialog
        kind={confirm}
        pending={send.isPending || setStatus.isPending || remove.isPending}
        onClose={() => setConfirm(null)}
        onConfirm={onConfirm}
      />

      {editable ? (
        <>
          <div className="grid gap-8 xl:grid-cols-2">
            <div className="print:hidden">
              <InvoiceForm
                form={form}
                kind={invoice.kind}
                clients={clients}
                defaultRateCents={brand.defaultHourlyRateCents}
                contracts={contracts}
                contractsApp={contractsApp}
                onGenerateContract={() =>
                  generateContract.mutate(undefined, {
                    onSuccess: (id) => router.push(`/contracts/${id}/edit`),
                    onError: onApiError,
                  })
                }
                generatingContract={generateContract.isPending}
              />
            </div>
            {/* Desktop preview; also the only thing that prints. */}
            <div className="hidden xl:block print:block">
              <div className="mx-auto max-w-[42rem] xl:sticky xl:top-4 print:max-w-none">
                <InvoiceDocument view={view} />
              </div>
            </div>
          </div>

          <div className="fixed right-4 bottom-4 xl:hidden print:hidden">
            <Sheet>
              <SheetTrigger render={<Button>{t("viewDocument")}</Button>} />
              <SheetContent
                side="bottom"
                className="max-h-[90dvh] overflow-y-auto"
              >
                <SheetHeader>
                  <SheetTitle>{title}</SheetTitle>
                </SheetHeader>
                <div className="p-4">
                  <InvoiceDocument view={view} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </>
      ) : (
        // Locked: the document is the truth; activity (payments, link, history) beside it.
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,42rem)]">
          <InvoiceActivity
            invoice={invoice}
            canManage={canManage}
            onError={onApiError}
          />
          <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">
            <InvoiceDocument view={view} />
          </div>
        </div>
      )}
    </div>
  );
}
