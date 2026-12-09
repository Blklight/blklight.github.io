import { describe, expect, it } from "vitest";
import { hourlyRateCents } from "@/features/invoices/rate";

describe("hourlyRateCents", () => {
  it("grosses up income and costs for taxes over the billable month", () => {
    // (8000 + 2000) / 0.9 / (25 × 52/12 h) = 102.56… → R$ 102,57
    expect(
      hourlyRateCents({
        incomeCents: 800000,
        costsCents: 200000,
        taxPct: 10,
        billableHoursPerWeek: 25,
      }),
    ).toBe(10257);
  });

  it("gives up on inputs it can't divide by", () => {
    const base = { incomeCents: 100000, costsCents: 0, taxPct: 0 };
    expect(hourlyRateCents({ ...base, billableHoursPerWeek: 0 })).toBeNull();
    expect(
      hourlyRateCents({ ...base, taxPct: 100, billableHoursPerWeek: 20 }),
    ).toBeNull();
    expect(
      hourlyRateCents({ ...base, incomeCents: 0, billableHoursPerWeek: 20 }),
    ).toBeNull();
  });
});
