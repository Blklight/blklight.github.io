export const WEEKS_PER_MONTH = 52 / 12;

export interface RateInput {
  /** What the freelancer wants to take home per month, in cents. */
  incomeCents: number;
  costsCents: number;
  /** Share of revenue that goes to taxes, 0–100. */
  taxPct: number;
  billableHoursPerWeek: number;
}

/** (income + costs) grossed up for taxes, over the billable hours of a month; null when it can't be computed. */
export function hourlyRateCents({
  incomeCents,
  costsCents,
  taxPct,
  billableHoursPerWeek,
}: RateInput): number | null {
  const hours = billableHoursPerWeek * WEEKS_PER_MONTH;
  if (!(hours > 0) || !(taxPct < 100) || taxPct < 0) return null;
  const net = Math.max(0, incomeCents) + Math.max(0, costsCents);
  if (net === 0) return null;
  return Math.ceil(net / (1 - taxPct / 100) / hours);
}
