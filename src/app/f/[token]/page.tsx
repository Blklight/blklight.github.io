"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { renderDocumentContent } from "@/features/documents/document-read";
import {
  decideQuote,
  InvoiceApiError,
  type QuoteDecision,
} from "@/features/invoices/api";
import { InvoiceDocument } from "@/features/invoices/components/invoice-document";
import {
  ActionStatus,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
} from "@/features/invoices/components/ui";
import { invoiceKeys, usePublicInvoice } from "@/features/invoices/queries";
import { isExpired } from "@/features/invoices/rules";

/**
 * Public document behind the share link, no login.
 * shortcut: client-side read from the localStorage mock (opens only in the
 * owner's browser); becomes a server fetch via public-api.server.ts with the API.
 */
export default function PublicInvoicePage() {
  // useParams is runtime data under cacheComponents: it must stream inside Suspense.
  return (
    <Suspense>
      <PublicInvoice />
    </Suspense>
  );
}

function PublicInvoice() {
  const t = useTranslations("invoices.public");
  const tErr = useTranslations("invoices.errors");
  const { token } = useParams<{ token: string }>();
  const queryClient = useQueryClient();
  const doc = usePublicInvoice(token);
  const [deciding, setDeciding] = useState(false);
  const [mode, setMode] = useState<"idle" | "approve" | "reject">("idle");
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [status, announce] = useActionStatus();

  if (doc.isError) return <Paper>{t("notFound")}</Paper>;
  if (!doc.data) return <Paper>{t("loading")}</Paper>;

  const view = doc.data;
  // Same schema serializer as published documents: never raw HTML from the API.
  const contractHtml = view.contract
    ? renderDocumentContent(view.contract.content)
    : "";
  const expired = isExpired(view);
  const canDecide = view.kind === "quote" && view.status === "sent" && !expired;

  const decide = async (input: QuoteDecision) => {
    setDeciding(true);
    try {
      const updated = await decideQuote(token, input);
      queryClient.setQueryData(invoiceKeys.public(token), updated);
      setMode("idle");
      announce(t(input.decision === "approve" ? "approved" : "rejected"));
    } catch (e) {
      announce(
        e instanceof InvoiceApiError ? tErr(e.code) : t("decisionError"),
        "error",
      );
    } finally {
      setDeciding(false);
    }
  };

  return (
    <Paper>
      <InvoiceDocument view={view} />
      {view.contract && (
        <section className="border border-foreground/20 p-4 text-sm print:hidden">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {t("contract")}
          </p>
          <p className="font-medium">{view.contract.title}</p>
          {contractHtml ? (
            <div
              className="doc-prose mt-3 max-h-96 overflow-y-auto"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML comes from renderDocumentContent (TipTap schema serializer) over the frozen contract JSON, same path as published documents
              dangerouslySetInnerHTML={{ __html: contractHtml }}
            />
          ) : (
            <p className="mt-1 text-muted-foreground">{t("contractPending")}</p>
          )}
        </section>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2 print:hidden [&>button]:rounded-xs [&>button]:font-mono [&>button]:text-xs [&>button]:uppercase [&>button]:tracking-wider">
        {(view.status === "approved" || view.status === "rejected") && (
          <p className="mr-auto text-sm text-muted-foreground">
            {t(`decided.${view.status}`)}
          </p>
        )}
        {expired && (
          <p className="mr-auto text-sm text-muted-foreground">
            {t("expired")}
          </p>
        )}
        <Button variant="outline" onClick={() => window.print()}>
          {t("pdf")}
        </Button>
        {canDecide && mode === "idle" && (
          <>
            <Button variant="outline" onClick={() => setMode("reject")}>
              {t("reject")}
            </Button>
            <button
              type="button"
              className={PRIMARY}
              onClick={() => setMode("approve")}
            >
              {t("approve")}
              <PrimaryArrow />
            </button>
          </>
        )}
      </div>
      <ActionStatus status={status} className="text-right print:hidden" />

      {canDecide && mode === "approve" && (
        <form
          className="flex flex-col gap-3 border border-foreground/20 p-4 print:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            decide({ decision: "approve", name, acceptContract: accepted });
          }}
        >
          <div className="flex flex-col gap-1 text-sm">
            <label htmlFor="approve-name">{t("yourName")}</label>
            <Input
              id="approve-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>
          {view.contract && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                required
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
              />
              {t("acceptContract", { title: view.contract.title })}
            </label>
          )}
          <p className="text-xs text-muted-foreground">{t("approvalNotice")}</p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMode("idle")}
            >
              {t("cancel")}
            </Button>
            <button
              type="submit"
              className={PRIMARY}
              disabled={
                deciding || !name.trim() || (!!view.contract && !accepted)
              }
            >
              {t("confirmApprove")}
              <PrimaryArrow />
            </button>
          </div>
        </form>
      )}

      {canDecide && mode === "reject" && (
        <form
          className="flex flex-col gap-3 border border-foreground/20 p-4 print:hidden"
          onSubmit={(e) => {
            e.preventDefault();
            decide({ decision: "reject", reason });
          }}
        >
          <div className="flex flex-col gap-1 text-sm">
            <label htmlFor="reject-reason">{t("reason")}</label>
            <Textarea
              id="reject-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMode("idle")}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" variant="destructive" disabled={deciding}>
              {t("confirmReject")}
            </Button>
          </div>
        </form>
      )}
    </Paper>
  );
}

/** Reading-page backdrop (same as a published text), no navbar: the client is not a Blklight user. */
function Paper({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-light book:bg-sepia dark:bg-dark background-texture relative z-0 min-h-dvh print:![background:none]">
      <TextureOverlay
        texture="grid"
        className="mix-blend-overlay print:hidden"
      />
      <main className="relative z-10 mx-auto flex max-w-[42rem] flex-col gap-4 px-4 py-12 print:max-w-none print:p-0">
        <style>
          {
            "@media print { @page { size: A4; margin: 14mm; } html, body, .main-background { background: #fff !important; } .main-background { padding: 0 !important; min-height: 0 !important; } [data-sonner-toaster] { display: none; } }"
          }
        </style>
        {children}
      </main>
    </section>
  );
}
