import { describe, expect, it } from "vitest";
import { convertTotals } from "@/features/invoices/rates";

const t = (currency: string, receivableCents: number, overdueCount = 0) => ({
  currency,
  receivableCents,
  overdueCents: 0,
  overdueCount,
  receivedThisMonthCents: 0,
});

describe("convertTotals", () => {
  it("folds currencies with a rate into the main one and keeps the rest apart", () => {
    const rates = { base: "BRL", date: "2026-11-27", rates: { USD: 0.2 } };
    const r = convertTotals(
      [t("BRL", 10000, 1), t("USD", 2000, 1), t("ARS", 500)],
      "BRL",
      rates,
    );
    expect(r.total).toMatchObject({
      currency: "BRL",
      receivableCents: 20000,
      overdueCount: 2,
    });
    expect(r.converted).toEqual(["USD"]);
    expect(r.apart.map((c) => c.currency)).toEqual(["ARS"]);
  });

  it("keeps every other currency apart without rates or with rates of another base", () => {
    const usd = { base: "USD", date: "x", rates: { BRL: 5 } };
    for (const rates of [null, usd]) {
      const r = convertTotals([t("BRL", 100), t("EUR", 50)], "BRL", rates);
      expect(r.total.receivableCents).toBe(100);
      expect(r.apart.map((c) => c.currency)).toEqual(["EUR"]);
    }
  });
});
