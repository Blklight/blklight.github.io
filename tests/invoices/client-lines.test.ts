import { describe, expect, it } from "vitest";
import { clientLines } from "@/features/invoices/client-lines";
import { totalsOf } from "@/features/invoices/rules";
import type {
  BrandProfile,
  InvoiceItem,
  PublicInvoice,
} from "@/features/invoices/types";

const fixed = (
  id: string,
  unitPriceCents: number,
  quantity = 1,
): InvoiceItem => ({
  id,
  type: "fixed",
  name: id,
  hours: 0,
  complexity: "low",
  quantity,
  unitPriceCents,
});

const view = (
  patch: Partial<PublicInvoice> = {},
  brand: Partial<BrandProfile> = {},
) =>
  ({
    kind: "quote",
    status: "draft",
    number: 1,
    projectName: "P",
    description: "",
    contingencyPct: 20,
    discountType: "percent",
    discountValue: 0,
    taxLabel: "",
    taxPct: 0,
    taxMode: "add",
    hoursPerDay: 8,
    currency: "BRL",
    issueDate: "2026-11-30",
    dueDate: null,
    validUntil: null,
    terms: "",
    items: [fixed("a", 33333), fixed("b", 10001, 3)],
    client: null,
    brand: { showContingency: false, ...brand } as BrandProfile,
    contract: null,
    paidCents: 0,
    approval: null,
    ...patch,
  }) as PublicInvoice;

/** What the document prints must always add up to the real total. */
const addsUp = (v: PublicInvoice) => {
  const c = clientLines(v);
  const lines = c.lines.reduce((s, l) => s + l.amountCents, 0);
  const tax = v.taxMode === "withhold" ? -c.taxCents : c.taxCents;
  expect(lines).toBe(c.subtotalCents);
  expect(c.subtotalCents - c.discountCents + c.contingencyCents + tax).toBe(
    totalsOf(v).totalCents,
  );
  return c;
};

describe("clientLines", () => {
  it("folds a private contingency into the items, total unchanged", () => {
    const c = addsUp(view());
    expect(c.contingencyCents).toBe(0);
    expect(c.lines[0]?.unitCents).toBe(40000);
  });

  it("holds with percent and fixed discounts and tax added or withheld", () => {
    addsUp(view({ discountType: "percent", discountValue: 10 }));
    addsUp(view({ discountType: "fixed", discountValue: 5077 }));
    addsUp(view({ taxPct: 5, taxMode: "add", discountValue: 7 }));
    addsUp(
      view({
        taxPct: 11.5,
        taxMode: "withhold",
        discountType: "fixed",
        discountValue: 999,
      }),
    );
  });

  it("keeps the contingency line when the brand shows it, or when there is none", () => {
    expect(
      addsUp(view({}, { showContingency: true })).contingencyCents,
    ).toBeGreaterThan(0);
    const none = addsUp(view({ contingencyPct: 0 }));
    expect(none.lines[0]?.unitCents).toBe(33333);
  });
});
