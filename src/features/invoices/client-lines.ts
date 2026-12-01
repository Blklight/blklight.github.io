import { itemTotals } from "./calc";
import { toCalcItem, totalsOf } from "./rules";
import type { InvoiceItem, PublicInvoice } from "./types";

export interface ClientLine {
  item: InvoiceItem;
  unitCents: number;
  amountCents: number;
}

/**
 * The money lines the client's document shows. With the brand's contingency
 * kept private (default), the contingency is folded into the item prices
 * instead of its own line: items and discount scale by (1 + pct), the
 * subtotal is derived from the real total and the rounding remainder goes to
 * the last item, so subtotal − discount ± tax always equals the frozen total.
 */
export function clientLines(view: PublicInvoice) {
  const totals = totalsOf(view);
  const raw: ClientLine[] = view.items.map((item) => ({
    item,
    unitCents: item.unitPriceCents,
    amountCents: itemTotals(toCalcItem(item)).costCents,
  }));
  const plain = {
    lines: raw,
    subtotalCents: totals.baseCents,
    discountCents: totals.discountCents,
    contingencyCents: totals.contingencyCents,
    taxCents: totals.taxCents,
    totalCents: totals.totalCents,
  };
  if (
    view.brand?.showContingency ||
    totals.contingencyCents === 0 ||
    raw.length === 0
  ) {
    return plain;
  }

  const factor = 1 + view.contingencyPct / 100;
  const taxSigned =
    view.taxMode === "withhold" ? -totals.taxCents : totals.taxCents;
  const discountCents = Math.round(totals.discountCents * factor);
  const subtotalCents = totals.totalCents - taxSigned + discountCents;
  let used = 0;
  const lines = raw.map((l, i) => {
    const last = i === raw.length - 1;
    const amountCents = last
      ? subtotalCents - used
      : Math.round(l.amountCents * factor);
    used += amountCents;
    return { ...l, unitCents: Math.round(l.unitCents * factor), amountCents };
  });
  return { ...plain, lines, subtotalCents, discountCents, contingencyCents: 0 };
}
