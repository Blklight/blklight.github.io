import { COMPLEXITY_MULTIPLIER, itemTotals } from "./calc";
import { toCalcItem, totalsOf } from "./rules";
import type { PublicInvoice } from "./types";

export function formatCurrency(
  cents: number,
  currency = "BRL",
  locale = "pt-BR",
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(cents / 100);
  } catch {
    // Half-typed or unknown ISO code while editing: show the number, never crash the render.
    return `${currency} ${new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(cents / 100)}`;
  }
}

export function formatHours(hours: number, locale = "pt-BR"): string {
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(hours)}h`;
}

/**
 * `mailto:` link that opens the user's mail client. It cannot attach files,
 * so the body carries the public link instead.
 */
export function buildMailto({
  to,
  subject,
  body,
}: {
  to?: string;
  subject: string;
  body: string;
}): string {
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${to ? encodeURIComponent(to) : ""}?${query}`;
}

/** YYYY-MM-DD (calendar date, no timezone) to the locale's short date. */
export function formatDate(isoDate: string, locale = "pt-BR"): string {
  return new Intl.DateTimeFormat(locale).format(
    new Date(`${isoDate}T12:00:00`),
  );
}

/** Translator for the `invoices.doc` namespace; kept structural so tests can pass a stub. */
export type DocT = (
  key: string,
  values?: Record<string, string | number>,
) => string;

/** Plain-text version of the document for "Copiar". */
export function toPlainText(
  view: PublicInvoice,
  t: DocT,
  locale = "pt-BR",
): string {
  const money = (c: number) => formatCurrency(c, view.currency, locale);
  const totals = totalsOf(view);
  const lines = [
    `${t(view.kind)} #${view.number} · ${view.projectName}`,
    view.brand?.businessName,
    view.client && `${t("billTo")}: ${view.client.name}`,
    `${t("issued")}: ${formatDate(view.issueDate, locale)}`,
    view.dueDate && `${t("dueDate")}: ${formatDate(view.dueDate, locale)}`,
    view.validUntil &&
      `${t("validUntil")}: ${formatDate(view.validUntil, locale)}`,
    view.description,
    "",
    ...view.items.map((item) => {
      const { costCents } = itemTotals(toCalcItem(item));
      const qty =
        item.type === "hourly"
          ? formatHours(
              item.hours * COMPLEXITY_MULTIPLIER[item.complexity],
              locale,
            )
          : `${item.quantity}×`;
      return `- ${item.name}: ${qty} × ${money(item.unitPriceCents)} = ${money(costCents)}`;
    }),
    "",
    `${t("subtotal")}: ${money(totals.baseCents)}`,
    totals.discountCents > 0 &&
      `${t("discount")}: − ${money(totals.discountCents)}`,
    totals.contingencyCents > 0 &&
      `${t("contingency", { pct: view.contingencyPct })}: ${money(totals.contingencyCents)}`,
    totals.taxCents > 0 &&
      `${view.taxLabel || t("tax")} (${view.taxPct}%): ${view.taxMode === "withhold" ? "−" : "+"} ${money(totals.taxCents)}`,
    `${t("total")}: ${money(totals.totalCents)}`,
    view.terms && `\n${t("terms")}:\n${view.terms}`,
    view.brand?.paymentInstructions &&
      `\n${t("payment")}: ${view.brand.paymentInstructions}`,
  ];
  return lines.filter((l) => typeof l === "string").join("\n");
}
