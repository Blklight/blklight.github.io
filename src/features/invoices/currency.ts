/** Offered first in the currency select; any other ISO 4217 code can be typed in. */
export const COMMON_CURRENCIES = [
  "BRL",
  "USD",
  "EUR",
  "GBP",
  "ARS",
  "CLP",
  "COP",
  "MXN",
  "CAD",
  "AUD",
  "JPY",
  "CHF",
] as const;

/** ISO 4217 shape and known to this runtime's Intl (unknown codes throw RangeError). */
export function isSupportedCurrency(code: string): boolean {
  if (!/^[A-Z]{3}$/.test(code)) return false;
  try {
    new Intl.NumberFormat("en", { style: "currency", currency: code });
    return (Intl.supportedValuesOf?.("currency") ?? [code]).includes(code);
  } catch {
    return false;
  }
}

export function currencyName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames(locale, { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}
