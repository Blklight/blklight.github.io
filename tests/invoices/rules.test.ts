import { describe, expect, it } from "vitest";
import { isSupportedCurrency } from "@/features/invoices/currency";
import { formatCurrency, toPlainText } from "@/features/invoices/format";
import {
  computeStats,
  daysUntil,
  displayStatus,
  isOverdue,
  toDocumentView,
} from "@/features/invoices/rules";
import type { BrandProfile, Invoice } from "@/features/invoices/types";

/** An invoice of R$576 (8h medium × R$50 = 480, +20%), sent and due on 2026-12-01. */
const invoice = (patch: Partial<Invoice> = {}): Invoice => ({
  id: "1",
  owner: "me",
  kind: "invoice",
  status: "sent",
  number: 1,
  clientId: "c",
  projectName: "App",
  description: "",
  contingencyPct: 20,
  discountType: "percent",
  discountValue: 0,
  taxLabel: "",
  taxPct: 0,
  taxMode: "add",
  hoursPerDay: 8,
  currency: "BRL",
  issueDate: "2026-11-01",
  dueDate: "2026-12-01",
  validUntil: null,
  terms: "",
  notes: "secret",
  items: [
    {
      id: "i",
      type: "hourly",
      name: "Backend",
      hours: 8,
      complexity: "medium",
      quantity: 0,
      unitPriceCents: 5000,
    },
  ],
  contractDocumentId: null,
  contractTitle: null,
  contractSnapshot: null,
  payments: [],
  events: [],
  approval: null,
  rejectionReason: null,
  publicToken: "t",
  sourceQuoteId: null,
  clientSnapshot: null,
  brandSnapshot: null,
  totalCentsSnapshot: 57600,
  sentAt: null,
  viewedAt: null,
  decidedAt: null,
  paidAt: null,
  createdAt: "",
  updatedAt: "",
  ...patch,
});

const pay = (amountCents: number, date = "2026-11-10") => ({
  id: date + amountCents,
  date,
  amountCents,
  method: "pix" as const,
  note: "",
});

describe("status", () => {
  it("derives partial, overdue and expired", () => {
    expect(displayStatus(invoice({ payments: [pay(100)] }), "2026-11-29")).toBe(
      "partial",
    );
    expect(displayStatus(invoice(), "2026-12-02")).toBe("overdue");
    const quote = invoice({ kind: "quote", validUntil: "2026-11-01" });
    expect(displayStatus(quote, "2026-11-29")).toBe("expired");
  });
});

describe("stats", () => {
  it("counts only the open amount, and payments by their own month", () => {
    const inv = invoice({
      payments: [pay(7600, "2026-11-10"), pay(100, "2026-10-31")],
    });
    expect(isOverdue(inv, "2026-12-02")).toBe(true);
    expect(computeStats([inv], "2026-12-02").byCurrency[0]).toMatchObject({
      receivableCents: 49900,
      overdueCents: 49900,
      overdueCount: 1,
      receivedThisMonthCents: 0,
    });
    expect(
      computeStats([inv], "2026-11-29").byCurrency[0].receivedThisMonthCents,
    ).toBe(7600);
  });

  it("keeps currencies apart", () => {
    const stats = computeStats(
      [invoice(), invoice({ currency: "USD" })],
      "2026-11-29",
    );
    expect(stats.byCurrency.map((c) => c.currency)).toEqual(["BRL", "USD"]);
  });
});

describe("document view", () => {
  it("exposes snapshots and paid amount, never notes or events", () => {
    const view = toDocumentView(invoice({ payments: [pay(100)] }), null, null);
    expect(view.paidCents).toBe(100);
    expect(view).not.toHaveProperty("notes");
    expect(view).not.toHaveProperty("events");
  });
});

describe("helpers", () => {
  it("currency, formatting and days", () => {
    expect(isSupportedCurrency("PEN")).toBe(true);
    expect(isSupportedCurrency("ZZZ")).toBe(false);
    expect(formatCurrency(1050, "US")).toBe("US 10,50");
    expect(daysUntil("2026-12-01", "2026-11-29")).toBe(2);
    expect(daysUntil("2026-03-09", "2026-03-07")).toBe(2);
  });

  it("lists items, adjustments, total and terms as plain text", () => {
    const inv = invoice({
      kind: "quote",
      discountValue: 10,
      taxLabel: "ISS",
      taxPct: 5,
      terms: "50/50",
      totalCentsSnapshot: null,
    });
    const t = (k: string, v?: Record<string, string | number>) =>
      v ? `${k}(${Object.values(v).join(",")})` : k;
    // Contingency shown (brand opt-in): 480 − 48 = 432; +20% = 518,40; +5% ISS = 25,92 → 544,32
    const shown = toPlainText(
      toDocumentView(inv, { showContingency: true } as BrandProfile, null),
      t,
    );
    expect(shown).toContain("- Backend: 9,6h × R$ 50,00 = R$ 480,00");
    expect(shown).toContain("discount: − R$ 48,00");
    expect(shown).toContain("ISS (5%): + R$ 25,92");
    expect(shown).toContain("total: R$ 544,32");
    // Private (default): the 20% folds into the price; same total, no contingency line.
    const text = toPlainText(toDocumentView(inv, null, null), t);
    expect(text).toContain("- Backend: 9,6h × R$ 60,00 = R$ 576,00");
    expect(text).toContain("discount: − R$ 57,60");
    expect(text).not.toContain("contingency");
    expect(text).toContain("total: R$ 544,32");
    expect(text).toContain("terms:\n50/50");
  });
});
