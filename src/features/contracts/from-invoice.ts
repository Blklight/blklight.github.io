import type { JSONContent } from "@tiptap/core";
import { formatCurrency, formatDate } from "@/features/invoices/format";
import { totalsOf } from "@/features/invoices/rules";
import type { BrandProfile, Client, Invoice } from "@/features/invoices/types";
import { guessIdType } from "./tax-id";
import type { ContractFields, Party } from "./types";

/** Translator for `contracts.fromInvoice`; structural so tests can pass a stub. */
export type FromInvoiceT = (
  key: string,
  values?: Record<string, string | number>,
) => string;

const text = (value: string): JSONContent => ({ type: "text", text: value });
const p = (value: string): JSONContent => ({
  type: "paragraph",
  content: value ? [text(value)] : [],
});
const h2 = (value: string): JSONContent => ({
  type: "heading",
  attrs: { level: 2 },
  content: [text(value)],
});

/**
 * A contract draft from a quote or invoice: parties from the brand and client,
 * object from the items, value and terms from the totals. The author edits it
 * in the editor before sending.
 */
export function contractFromInvoice(
  invoice: Invoice,
  brand: BrandProfile,
  client: Client | null,
  t: FromInvoiceT,
  locale = "pt-BR",
): { title: string; content: JSONContent; fields: ContractFields } {
  const total = totalsOf(invoice).totalCents;
  const contractor = brand.businessName.trim() || t("contractorFallback");
  const clientName = client?.name.trim() || t("clientFallback");
  const items = invoice.items.filter((i) => i.name.trim());

  const content: JSONContent = {
    type: "doc",
    content: [
      h2(t("partiesHeading")),
      p(t("parties", { contractor, client: clientName })),
      h2(t("objectHeading")),
      p(
        invoice.description.trim() ||
          t("object", { project: invoice.projectName }),
      ),
      ...(items.length
        ? [
            {
              type: "bulletList",
              content: items.map((i) => ({
                type: "listItem",
                content: [p(i.name)],
              })),
            },
          ]
        : []),
      h2(t("paymentHeading")),
      p(
        t("payment", {
          total: formatCurrency(total, invoice.currency, locale),
        }),
      ),
      ...(invoice.terms.trim() ? [p(invoice.terms.trim())] : []),
      h2(t("termHeading")),
      p(
        invoice.dueDate
          ? t("termUntil", { date: formatDate(invoice.dueDate, locale) })
          : t("termOpen"),
      ),
      h2(t("generalHeading")),
      p(t("general")),
    ],
  };

  const parties: Party[] = [
    {
      role: "contractor",
      name: contractor,
      taxId: brand.taxId,
      idType: guessIdType(brand.taxId),
      email: brand.email,
      address: brand.address,
    },
    ...(client
      ? [
          {
            role: "client" as const,
            name: client.name,
            taxId: client.taxId,
            idType: guessIdType(client.taxId),
            email: client.email,
            address: client.address,
          },
        ]
      : []),
  ];

  return {
    title: t("title", { project: invoice.projectName || clientName }),
    content,
    fields: {
      parties,
      amountCents: total,
      currency: invoice.currency,
      paymentTerms: invoice.terms.trim(),
      startsAt: null,
      endsAt: invoice.dueDate,
      signBy: invoice.validUntil,
    },
  };
}
