import { getLocale, getTranslations } from "next-intl/server";
import {
  DocumentFooterRenderer,
  DocumentHeaderRenderer,
} from "@/components/document/letterhead-renderer";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { DocumentBody } from "@/components/reader/document-body";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { formatSignatureDate as signatureDate } from "@/features/documents/design/signature";
import {
  derivePaperDesign,
  documentParts,
  linkedLetterhead,
} from "@/features/documents/document-read";
import { formatCurrency, formatDate } from "@/features/invoices/format";
import { cn } from "@/lib/utils";
import type { DocumentStyle } from "@/types/api.types";
import { maskDocument } from "../mask";
import { formatDocument, guessIdType, partyIdType } from "../tax-id";
import { type ContractSnapshot, type PublicContract, partyOf } from "../types";
import { SignatureArea } from "./signature-area";

const NO_STYLE: DocumentStyle = {
  typography: "serif",
  paperStyle: null,
  paperTexture: null,
  coverSettings: null,
  documentHeader: null,
  documentFooter: null,
  documentSignature: null,
};

/**
 * The frozen copy as the client reads and prints it: the document's paper and
 * letterhead, the parties and terms, the text, and a line to verify the copy.
 */
export type PaperCopy = Pick<
  ContractSnapshot,
  "title" | "content" | "style" | "author" | "organization" | "fields"
> &
  Partial<Pick<ContractSnapshot, "version" | "hash" | "sentAt">>;

export async function ContractPaper({
  snapshot,
  signatures,
  children,
}: {
  /** A contract's frozen copy; an invoice's copy has no version, hash or send date. */
  snapshot: PaperCopy;
  /** Who signed this copy on the platform: their areas show the stamp. */
  signatures?: PublicContract["signatures"];
  /** Signature state and actions, below the text. */
  children?: React.ReactNode;
}) {
  const t = await getTranslations("contracts.public");
  const tRoles = await getTranslations("contracts.fields.roles");
  const tSign = await getTranslations("contracts.signature");
  const tk = await getTranslations("kinds");
  const locale = await getLocale();
  const style = { ...NO_STYLE, ...(snapshot.style ?? {}) } as DocumentStyle;
  // Contracts use plain paper: a paper color, texture or grain saved on the style is ignored.
  const { fontClass, paperColors, paperTexture, textureStyle } =
    derivePaperDesign({ ...style, paperStyle: null, paperTexture: null });
  const { header, footer } = linkedLetterhead(style);
  const textContext: LetterheadTextContext = {
    author: snapshot.author,
    organization: snapshot.organization,
    typeLabel: tk("contract.label"),
  };
  const { fields } = snapshot;
  const muted = { color: paperColors?.muted || undefined };

  return (
    <PaperSurface
      as="article"
      paperColors={paperColors}
      paperTexture={paperTexture}
      textureStyle={textureStyle}
      className="contract-paper bg-background shadow-xl print:shadow-none"
      contentClassName="contract-sheet md:p-10 p-8"
    >
      {header.enabled && (
        <DocumentHeaderRenderer
          header={header}
          className="mb-4"
          textContext={textContext}
        />
      )}
      <h1
        data-doc-title
        className={cn(
          "mb-6 text-3xl font-bold tracking-tight md:text-4xl",
          fontClass,
        )}
        style={{ color: paperColors?.text || undefined }}
      >
        {snapshot.title}
      </h1>

      {fields.parties.length > 0 && (
        <section aria-label={t("parties")} className="mb-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            {fields.parties.map((p) => (
              <div key={`${p.role}-${p.name}-${p.taxId}`} className="text-sm">
                <dt
                  className="font-mono text-xs uppercase tracking-wider"
                  style={muted}
                >
                  {tRoles(p.role)}
                </dt>
                <dd className="font-medium">{p.name}</dd>
                {p.taxId && (
                  <dd style={muted}>
                    {formatDocument(p.taxId, partyIdType(p))}
                  </dd>
                )}
                {p.email && <dd style={muted}>{p.email}</dd>}
                {p.address && (
                  <dd className="whitespace-pre-line" style={muted}>
                    {p.address}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      )}

      {(fields.amountCents !== null ||
        fields.startsAt ||
        fields.endsAt ||
        fields.paymentTerms) && (
        <section aria-label={t("terms")} className="mb-6">
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {fields.amountCents !== null && (
              <div>
                <dt
                  className="font-mono text-xs uppercase tracking-wider"
                  style={muted}
                >
                  {t("amount")}
                </dt>
                <dd className="font-medium">
                  {formatCurrency(fields.amountCents, fields.currency, locale)}
                </dd>
              </div>
            )}
            {fields.startsAt && (
              <div>
                <dt
                  className="font-mono text-xs uppercase tracking-wider"
                  style={muted}
                >
                  {t("startsAt")}
                </dt>
                <dd>{formatDate(fields.startsAt, locale)}</dd>
              </div>
            )}
            {fields.endsAt && (
              <div>
                <dt
                  className="font-mono text-xs uppercase tracking-wider"
                  style={muted}
                >
                  {t("endsAt")}
                </dt>
                <dd>{formatDate(fields.endsAt, locale)}</dd>
              </div>
            )}
            {fields.paymentTerms && (
              <div className="sm:col-span-3">
                <dt
                  className="font-mono text-xs uppercase tracking-wider"
                  style={muted}
                >
                  {t("paymentTerms")}
                </dt>
                <dd className="whitespace-pre-line">{fields.paymentTerms}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      <div
        className="mb-6 h-px"
        style={{
          backgroundColor: paperColors
            ? `${paperColors.text}33`
            : "hsl(var(--foreground) / 0.2)",
        }}
      />

      <DocumentBody
        parts={documentParts(snapshot.content)}
        className={cn("doc-contract", fontClass)}
        style={getPaperProseStyle(paperColors)}
        renderSignature={(part, index) => {
          const party = partyOf(fields.parties, part.party);
          const signed =
            part.mode === "platform" && party?.id
              ? signatures?.find((s) => s.partyId === party.id)?.signature
              : null;
          return (
            <SignatureArea
              key={index}
              mode={part.mode}
              role={party ? tRoles(party.role) : part.label || tSign("party")}
              name={party ? party.name : part.name}
              document={
                party
                  ? party.taxId
                    ? formatDocument(party.taxId, partyIdType(party))
                    : ""
                  : part.document
              }
              color={paperColors?.text || undefined}
              signed={
                signed
                  ? {
                      name: signed.name,
                      document: maskDocument(
                        formatDocument(
                          signed.taxId,
                          signed.idType ?? guessIdType(signed.taxId),
                        ),
                      ),
                      date: signatureDate(signed.at),
                    }
                  : null
              }
              labels={{
                name: tSign("name"),
                document: tSign("document"),
                awaiting: tSign("awaiting"),
                footer: tSign(`footer.${part.mode}`),
              }}
            />
          );
        }}
      />

      {children}

      {snapshot.hash && snapshot.version && snapshot.sentAt && (
        <p
          className="mt-10 break-all font-mono text-[0.6875rem] leading-relaxed"
          style={muted}
        >
          {t("verify", {
            version: snapshot.version,
            date: new Intl.DateTimeFormat(locale, {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "America/Sao_Paulo",
            }).format(new Date(snapshot.sentAt as string)),
          })}{" "}
          SHA-256 {snapshot.hash}
        </p>
      )}

      {footer.enabled && (
        <DocumentFooterRenderer
          footer={footer}
          className="mt-4"
          textContext={textContext}
        />
      )}
    </PaperSurface>
  );
}
