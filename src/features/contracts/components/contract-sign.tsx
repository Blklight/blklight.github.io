"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuthStore } from "@/store/useAuthStore";
import {
  ContractApiError,
  declineContract,
  markContractSeen,
  requestSignCode,
  signContract,
} from "../api";
import { maskDocument } from "../mask";
import {
  formatDocument,
  guessIdType,
  normalizeTaxId,
  partyIdType,
  validDocument,
} from "../tax-id";
import { type PublicContract, partyOf } from "../types";

const GOV_BR_SIGN = "https://www.gov.br/pt-br/servicos/assinatura-eletronica";

/** Signature state of the link and, while it is open, the sign and decline forms. */
export function ContractSign({
  token,
  view,
}: {
  token: string;
  view: PublicContract;
}) {
  const t = useTranslations("contracts.public");
  const tErr = useTranslations("contracts.errors");
  const tTypes = useTranslations("contracts.fields.idTypes");
  const router = useRouter();
  // Server and browser must format alike (hydration): explicit locale and time zone.
  const locale = useLocale();
  const id = useId();
  const resultRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"sign" | "decline">("sign");
  const [name, setName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { snapshot, signature, external } = view;

  useEffect(() => {
    markContractSeen(token);
  }, [token]);

  const at = (iso: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(iso));

  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState<string | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);
  const sendCode = async () => {
    setCodeBusy(true);
    setError(null);
    try {
      setCodeSent((await requestSignCode(token, snapshot.hash)).email);
    } catch (e) {
      setError(e instanceof ContractApiError ? tErr(e.code) : tErr("generic"));
    } finally {
      setCodeBusy(false);
    }
  };

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      router.refresh();
      resultRef.current?.focus();
    } catch (e) {
      setError(e instanceof ContractApiError ? tErr(e.code) : tErr("generic"));
    } finally {
      setBusy(false);
    }
  };

  // The link's party: its document type, when the author filled one, sets what the number must be.
  const party = view.me
    ? partyOf(snapshot.fields.parties, view.me.partyId)
    : undefined;
  const idType =
    party && normalizeTaxId(party.taxId) ? partyIdType(party) : null;
  const mine = view.signatures.find(
    (s) => s.partyId === view.me?.partyId,
  )?.signature;
  const signedList = view.signatures.flatMap((s) =>
    s.signature ? [s.signature] : [],
  );
  const pending = view.signatures.length - signedList.length;
  // The account read on the server is unknown: decide after mount, like the stored session.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const user = useAuthStore((s) => s.user);
  const account = view.me?.username ?? null;
  const wrongAccount =
    mounted && account !== null && user?.username !== account;
  const taxIdValid = idType
    ? validDocument(taxId, idType)
    : normalizeTaxId(taxId).length >= 3;
  const open =
    view.status === "sent" && !view.expired && view.me !== null && !mine;

  return (
    <section
      aria-label={t("signature")}
      className="mt-12 flex flex-col gap-4 border-t border-current/20 pt-6"
    >
      <div
        ref={resultRef}
        tabIndex={-1}
        aria-live="polite"
        className="outline-none"
      >
        {(signedList.length > 0
          ? signedList
          : signature
            ? [signature]
            : []
        ).map((s) => (
          <p key={`${s.partyId}-${s.at}`} className="text-sm">
            {t("signedBy", {
              name: s.name,
              taxId: maskDocument(
                formatDocument(s.taxId, s.idType ?? guessIdType(s.taxId)),
              ),
              date: at(s.at),
            })}
          </p>
        ))}
        {view.status === "sent" && pending > 0 && signedList.length > 0 && (
          <p className="text-sm">{t("pending", { count: pending })}</p>
        )}
        {view.me === null && view.status === "sent" && (
          <p className="text-sm">{t("viewOnly")}</p>
        )}
        {!signature && external && (
          <p className="text-sm">
            {t("signedExternally", { date: at(external.at) })}
          </p>
        )}
        {view.status === "declined" && (
          <p className="text-sm">{t("declined")}</p>
        )}
        {view.expired && <p className="text-sm">{t("expired")}</p>}
      </div>

      {open && account !== null && !mounted ? null : open && wrongAccount ? (
        <p className="text-sm print:hidden">
          {t.rich(user ? "otherAccount" : "loginToSign", {
            account: `@${account}`,
            link: (chunks) => (
              <Link
                href={`/auth?next=${encodeURIComponent(`/c/${token}`)}`}
                className="underline underline-offset-4"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      ) : (
        open && (
          <div className="flex flex-col gap-4 print:hidden">
            {snapshot.fields.signBy && (
              <p className="text-sm">
                {t("signBy", {
                  date: new Intl.DateTimeFormat(locale, {
                    dateStyle: "long",
                  }).format(new Date(`${snapshot.fields.signBy}T12:00:00`)),
                })}
              </p>
            )}
            {mode === "sign" ? (
              <form
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() =>
                    signContract(token, {
                      name,
                      taxId,
                      hash: snapshot.hash,
                      code: view.me?.email ? code : undefined,
                    }),
                  );
                }}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor={`${id}-name`}>{t("name")}</FieldLabel>
                    <Input
                      id={`${id}-name`}
                      required
                      minLength={3}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${id}-tax`}>
                      {idType
                        ? t("taxIdOf", { type: tTypes(idType) })
                        : t("taxId")}
                    </FieldLabel>
                    <Input
                      id={`${id}-tax`}
                      required
                      value={taxId}
                      aria-invalid={(taxId !== "" && !taxIdValid) || undefined}
                      aria-describedby={`${id}-tax-hint`}
                      onChange={(e) => setTaxId(e.target.value)}
                    />
                    <p id={`${id}-tax-hint`} className="text-xs opacity-70">
                      {taxId !== "" && !taxIdValid
                        ? t("taxIdInvalid")
                        : t("taxIdHelp")}
                    </p>
                  </Field>
                </div>
                {view.me?.email && (
                  <Field>
                    <FieldLabel htmlFor={`${id}-code`}>{t("code")}</FieldLabel>
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        id={`${id}-code`}
                        required
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\d{6}"
                        maxLength={6}
                        className="w-32 font-mono tracking-widest"
                        value={code}
                        aria-describedby={`${id}-code-hint`}
                        onChange={(e) =>
                          setCode(e.target.value.replace(/\D/g, ""))
                        }
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={codeBusy}
                        onClick={sendCode}
                      >
                        {codeSent ? t("codeResend") : t("codeSend")}
                      </Button>
                    </div>
                    <p id={`${id}-code-hint`} className="text-xs opacity-70">
                      {codeSent
                        ? t("codeSent", { email: codeSent })
                        : t("codeHelp", { email: view.me.email })}
                    </p>
                  </Field>
                )}
                <label
                  htmlFor={`${id}-accept`}
                  className="flex items-start gap-2 text-sm"
                >
                  <Checkbox
                    id={`${id}-accept`}
                    checked={accepted}
                    onCheckedChange={(v) => setAccepted(v === true)}
                    className="mt-0.5"
                  />
                  {t("accept", { version: snapshot.version })}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="submit"
                    disabled={
                      busy ||
                      !accepted ||
                      !taxIdValid ||
                      name.trim().length < 3 ||
                      (!!view.me?.email && code.length !== 6)
                    }
                  >
                    {busy ? t("signing") : t("sign")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMode("decline")}
                  >
                    {t("declineOpen")}
                  </Button>
                </div>
              </form>
            ) : (
              <form
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() =>
                    declineContract(token, { reason, hash: snapshot.hash }),
                  );
                }}
              >
                <Field>
                  <FieldLabel htmlFor={`${id}-reason`}>
                    {t("reason")}
                  </FieldLabel>
                  <Textarea
                    id={`${id}-reason`}
                    rows={3}
                    maxLength={1000}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" variant="destructive" disabled={busy}>
                    {t("decline")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMode("sign")}
                  >
                    {t("back")}
                  </Button>
                </div>
              </form>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        )
      )}

      <div className="flex flex-col gap-1 print:hidden">
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
          >
            {t("pdf")}
          </Button>
        </div>
        <p className="text-xs opacity-70">
          {t.rich("pdfHelp", {
            link: (chunks) => (
              <a
                href={GOV_BR_SIGN}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </div>
    </section>
  );
}
