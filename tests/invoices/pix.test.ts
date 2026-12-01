import { describe, expect, it } from "vitest";
import { buildPixPayload, crc16 } from "@/features/invoices/pix";

describe("PIX BR Code", () => {
  it("computes the CRC of the Banco Central manual example", () => {
    const body =
      "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304";
    expect(crc16(body)).toBe("1D3D");
  });

  it("builds the manual example's fields (name upper-cased)", () => {
    const payload = buildPixPayload({
      key: "123e4567-e12b-12d1-a456-426655440000",
      name: "Fulano de Tal",
      city: "BRASILIA",
    });
    expect(payload.slice(0, -4)).toBe(
      "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913FULANO DE TAL6008BRASILIA62070503***6304",
    );
  });

  it("adds the amount and strips accents", () => {
    const payload = buildPixPayload({
      key: "a@b.com",
      name: "João Ação",
      city: "São Paulo",
      amountCents: 64800,
      txid: "FAT-001",
    });
    expect(payload).toContain("5406648.00");
    expect(payload).toContain("5909JOAO ACAO");
    expect(payload).toContain("6009SAO PAULO");
    expect(payload).toContain("0506FAT001");
    expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)));
  });
});
