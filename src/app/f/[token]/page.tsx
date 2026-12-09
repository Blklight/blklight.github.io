"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  decideQuote,
  InvoiceApiError,
  type QuoteDecision,
} from "@/features/invoices/api";
import { InvoiceDocument } from "@/features/invoices/components/invoice-document";
import { useDocumentCode } from "@/features/invoices/components/status-badge";
import {
  ActionStatus,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
} from "@/features/invoices/components/ui";
import { formatDate } from "@/features/invoices/format";
import { invoiceKeys, usePublicInvoice } from "@/features/invoices/queries";
import { isExpired } from "@/features/invoices/rules";

/** Public document behind the share link, no login. Reads the frozen copy from the public API. */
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
  const tDoc = useTranslations("invoices.doc");
  const documentCode = useDocumentCode();
  // Tab title: "Orçamento ORC-007 · Studio X" once the document loads.
  const pageTitle = doc.data
    ? [
        `${tDoc(doc.data.kind)} ${documentCode(doc.data.kind, doc.data.number)}`,
        doc.data.brand?.businessName,
      ]
        .filter(Boolean)
        .join(" · ")
    : null;
  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
  }, [pageTitle]);
  const [deciding, setDeciding] = useState(false);
  const [mode, setMode] = useState<"idle" | "approve" | "reject">("idle");
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [status, announce] = useActionStatus();

  if (doc.isError) {
    return (
      <Paper>
        <div className="flex flex-col items-start gap-3 py-10">
          <h1 className="font-mono text-2xl font-bold uppercase tracking-tight">
            {t("notFoundTitle")}
          </h1>
          <p className="text-muted-foreground">{t("notFound")}</p>
          <p className="text-sm">{t("notFoundHint")}</p>
        </div>
      </Paper>
    );
  }
  if (!doc.data) return <Paper>{t("loading")}</Paper>;

  const view = doc.data;
  // A contract already signed for this exact copy needs no second acceptance (API rule).
  const mustAccept = !!view.contract && !view.contract.signature;
  const expired = isExpired(view);
  const canDecide = view.kind === "quote" && view.status === "sent" && !expired;

  const decide = async (input: QuoteDecision) => {
    setDeciding(true);
    try {
      const updated = await decideQuote(token, input);
      queryClient.setQueryData(invoiceKeys.public(token), updated);
      setMode("idle");
      // Success shows in the decided line below (live region); only errors use the status.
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
          {view.contract.signature && (
            <p className="mt-1">
              {view.contract.signature.name
                ? t("contractSignedBy", {
                    name: view.contract.signature.name,
                    date: formatDate(view.contract.signature.at.slice(0, 10)),
                  })
                : t("contractSignedExternally", {
                    date: formatDate(view.contract.signature.at.slice(0, 10)),
                  })}
            </p>
          )}
          {view.contract.content ? (
            <Link
              href={`/f/${encodeURIComponent(token)}/contrato`}
              className="mt-2 inline-block underline underline-offset-4"
            >
              {t("readContract")}
            </Link>
          ) : (
            <p className="mt-1 text-muted-foreground">{t("contractPending")}</p>
          )}
        </section>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2 print:hidden [&>button]:rounded-xs [&>button]:font-mono [&>button]:text-xs [&>button]:uppercase [&>button]:tracking-wider">
        {(view.status === "approved" || view.status === "rejected") && (
          <p
            aria-live="polite"
            className="mr-auto text-sm text-muted-foreground"
          >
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
          {mustAccept && view.contract && (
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
              disabled={deciding || !name.trim() || (mustAccept && !accepted)}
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
      <div className="relative z-10 mx-auto flex max-w-[42rem] flex-col gap-4 px-4 py-12 print:max-w-none print:p-0">
        <style>
          {
            "@media print { @page { size: A4; margin: 0; } html { background: #fff !important; } body, .main-background { background: transparent !important; } .main-background { padding: 0 !important; min-height: 0 !important; } [data-sonner-toaster] { display: none; } }"
          }
        </style>
        {children}
      </div>
    </section>
  );
}
