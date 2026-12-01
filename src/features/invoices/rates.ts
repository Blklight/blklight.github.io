import type { CurrencyTotals } from "./types";

/** GET /api/v1/invoices/rates: ECB rates, units of each currency per 1 unit of `base`. */
export interface Rates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface ConvertedTotals {
  /** Main-currency totals including every currency that has a rate. */
  total: CurrencyTotals;
  /** Currencies that were folded in (shown as "inclui ... convertido"). */
  converted: string[];
  /** Currencies without a rate (e.g. ARS, CLP, COP): still shown apart. */
  apart: CurrencyTotals[];
}

const MONEY_KEYS = [
  "receivableCents",
  "overdueCents",
  "receivedThisMonthCents",
] as const;

/**
 * Folds other currencies into the main one: an amount in X is X ÷ rate(X),
 * since rates are X per 1 main. Estimates only; documents keep their currency.
 */
export function convertTotals(
  byCurrency: CurrencyTotals[],
  main: string,
  rates: Rates | null,
): ConvertedTotals {
  const total: CurrencyTotals = {
    currency: main,
    receivableCents: 0,
    overdueCents: 0,
    overdueCount: 0,
    receivedThisMonthCents: 0,
  };
  const converted: string[] = [];
  const apart: CurrencyTotals[] = [];
  for (const c of byCurrency) {
    const rate =
      c.currency === main
        ? 1
        : rates?.base === main
          ? rates.rates[c.currency]
          : undefined;
    if (!rate) {
      apart.push(c);
      continue;
    }
    for (const k of MONEY_KEYS) total[k] += Math.round(c[k] / rate);
    total.overdueCount += c.overdueCount;
    if (c.currency !== main) converted.push(c.currency);
  }
  return { total, converted, apart };
}
