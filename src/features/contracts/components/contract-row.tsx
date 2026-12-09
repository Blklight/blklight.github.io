"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatCurrency } from "@/features/invoices/format";
import { cn } from "@/lib/utils";
import {
  attachSignedPdf,
  ContractApiError,
  downloadSignedPdf,
  sendContract,
  setContractLink,
} from "../api";
import { useContractMutation } from "../queries";
import { clientParty, contractState } from "../state";
import { type Contract, partyOf } from "../types";

const STATE_TONE: Record<string, string> = {
  draft: "border-foreground/40 text-muted-foreground",
  sent: "border-foreground",
  viewed: "border-foreground",
  signed: "border-foreground bg-foreground text-background",
  declined: "border-crimson-600 text-crimson-600 dark:text-crimson-400",
  expired: "border-foreground/40 text-muted-foreground",
};

type Announce = (text: string, tone?: "ok" | "error") => void;

/** One contract in the panel: state, counterpart, value, link actions, signed PDF and history. */
export function ContractRow({
  contract: c,
  locale,
  announce,
}: {
  contract: Contract;
  locale: string;
  announce: Announce;
}) {
  const t = useTranslations("contracts.panel");
  const tRoles = useTranslations("contracts.fields.roles");
  const tErr = useTranslations("contracts.errors");
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmResend, setConfirmResend] = useState(false);
  const state = contractState(c);
  const client = clientParty(c);
  const urlOf = (token: string | null) =>
    token && typeof window !== "undefined"
      ? `${window.location.origin}/c/${token}`
      : null;
  const link = urlOf(c.publicToken);
  const copy = (url: string) =>
    navigator.clipboard
      .writeText(url)
      .then(() => announce(t("copied")))
      .catch(onError);

  const onError = (e: unknown) =>
    announce(
      e instanceof ContractApiError ? tErr(e.code) : tErr("generic"),
      "error",
    );
  const send = useContractMutation(() => sendContract(c.documentId));
  const linkAction = useContractMutation((action: "revoke" | "regenerate") =>
    setContractLink(c.documentId, action),
  );
  const attach = useContractMutation((file: File) =>
    attachSignedPdf(c.documentId, file),
  );

  const doSend = () => {
    setConfirmResend(false);
    send.mutate(undefined, {
      onSuccess: (r) => announce(t("sentOk", { version: r.version })),
      onError,
    });
  };

  const download = async (fileId: string, name: string) => {
    try {
      const blob = await downloadSignedPdf(c.documentId, fileId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      onError(e);
    }
  };

  const at = (iso: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));

  return (
    <article className="border border-foreground bg-background p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-medium">
            <Link
              href={`/contracts/${c.documentId}/edit`}
              className="underline-offset-4 hover:underline"
            >
              {c.title}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">
            {[
              client?.name ?? t("noClient"),
              c.fields.amountCents !== null &&
                formatCurrency(c.fields.amountCents, c.fields.currency, locale),
              c.version > 0 && t("version", { version: c.version }),
              c.status === "sent" &&
                c.progress.total > 1 &&
                t("progress", c.progress),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {c.outdated && (
            <p className="mt-1 text-sm">
              {state === "signed"
                ? t("editedAfterSigning")
                : t("editedAfterSending")}
            </p>
          )}
        </div>
        <span
          className={cn(
            "rounded-xs border px-2 py-0.5 font-mono text-xs uppercase tracking-wider",
            STATE_TONE[state],
          )}
        >
          {t(`state.${state}`)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {confirmResend ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{t("resendWarning")}</span>
            <Button size="sm" onClick={doSend} disabled={send.isPending}>
              {t("resendConfirm")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmResend(false)}
            >
              {t("cancel")}
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant={c.version === 0 || c.outdated ? "default" : "outline"}
            disabled={send.isPending}
            onClick={() =>
              c.status === "signed" ? setConfirmResend(true) : doSend()
            }
          >
            {c.version === 0 ? t("send") : t("resend")}
          </Button>
        )}
        {link && (
          <>
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              {t("openLink")}
            </a>
            <Button
              size="sm"
              variant="ghost"
              disabled={linkAction.isPending}
              onClick={() =>
                linkAction.mutate("revoke", {
                  onSuccess: () => announce(t("revoked")),
                  onError,
                })
              }
            >
              {t("revoke")}
            </Button>
          </>
        )}
        {!link && c.version > 0 && (
          <Button
            size="sm"
            variant="ghost"
            disabled={linkAction.isPending}
            onClick={() =>
              linkAction.mutate("regenerate", {
                onSuccess: () => announce(t("regenerated")),
                onError,
              })
            }
          >
            {t("regenerate")}
          </Button>
        )}
        {(c.status === "sent" || c.status === "signed") && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file)
                  attach.mutate(file, {
                    onSuccess: () => announce(t("attached")),
                    onError,
                  });
              }}
            />
            <Button
              size="sm"
              variant="ghost"
              disabled={attach.isPending}
              onClick={() => fileRef.current?.click()}
            >
              {t("attachPdf")}
            </Button>
          </>
        )}
      </div>

      {c.signers.length > 0 && (
        <ul aria-label={t("signers")} className="mt-4 flex flex-col gap-2">
          {c.signers.map((s) => {
            const party = partyOf(c.fields.parties, s.partyId);
            const url = urlOf(s.token);
            return (
              <li
                key={s.partyId}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-2 text-sm"
              >
                <span className="font-medium">
                  {party ? tRoles(party.role) : "—"}
                  {party?.name ? ` · ${party.name}` : ""}
                </span>
                {s.username && (
                  <span className="text-muted-foreground">@{s.username}</span>
                )}
                <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {s.signedAt
                    ? t("signerSigned", { date: at(s.signedAt) })
                    : t("signerPending")}
                </span>
                {url && !s.signedAt && (
                  <Button size="sm" variant="outline" onClick={() => copy(url)}>
                    {t("copySignerLink")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {(c.signatures.length > 0 ||
        c.external.length > 0 ||
        c.events.length > 0) && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-mono text-xs uppercase tracking-wider">
            {t("history")}
          </summary>
          <ul className="mt-2 flex flex-col gap-1">
            {c.signatures.map((s) => (
              <li key={`${s.version}-${s.at}`}>
                {t("signatureLine", {
                  name: s.name,
                  version: s.version,
                  date: at(s.at),
                  ip: s.ip,
                })}
              </li>
            ))}
            {c.external.map((f) => (
              <li key={f.fileId} className="flex flex-wrap items-center gap-2">
                {t("externalLine", { version: f.version, date: at(f.at) })}
                {!f.digitallySigned && <span>{t("noDigitalSignature")}</span>}
                <button
                  type="button"
                  className="underline underline-offset-4"
                  onClick={() => download(f.fileId, f.fileName)}
                >
                  {f.fileName}
                </button>
              </li>
            ))}
            {c.events.map((e) => (
              <li key={`${e.type}-${e.at}`} className="text-muted-foreground">
                {at(e.at)} · {t(`events.${e.type}`)}
                {e.detail ? ` · ${e.detail}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
