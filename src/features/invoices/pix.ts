/**
 * Static PIX "BR Code" (EMV QRCPS-MPM) built locally: no PSP, no fee.
 * Any bank app reads it; payment confirmation stays manual.
 * Spec: Banco Central do Brasil, "Manual de Padrões para Iniciação do Pix".
 */

const field = (id: string, value: string) =>
  `${id}${String(value.length).padStart(2, "0")}${value}`;

/** Upper-case ASCII without accents, as the spec recommends for name and city. */
const ascii = (s: string, max: number) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .toUpperCase()
    .trim()
    .slice(0, max);

/** CRC16-CCITT-FALSE (poly 0x1021, init 0xFFFF), 4 upper-case hex digits. */
export function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++)
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function buildPixPayload({
  key,
  name,
  city,
  amountCents,
  txid,
}: {
  key: string;
  name: string;
  city: string;
  /** Omitted or 0: the payer types the amount. */
  amountCents?: number;
  /** Up to 25 alphanumerics; "***" when absent. */
  txid?: string;
}): string {
  const tx = (txid ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const body =
    field("00", "01") +
    field("26", field("00", "br.gov.bcb.pix") + field("01", key.trim())) +
    field("52", "0000") +
    field("53", "986") +
    (amountCents ? field("54", (amountCents / 100).toFixed(2)) : "") +
    field("58", "BR") +
    field("59", ascii(name, 25) || "N") +
    field("60", ascii(city, 15) || "BRASIL") +
    field("62", field("05", tx)) +
    "6304";
  return body + crc16(body);
}
