import { describe, expect, it } from "vitest";
import {
  formatTaxId,
  normalizeTaxId,
  taxIdKind,
} from "@/features/contracts/tax-id";

describe("taxIdKind", () => {
  it("accepts valid CPF and CNPJ, numeric or alphanumeric", () => {
    expect(taxIdKind("529.982.247-25")).toBe("cpf");
    expect(taxIdKind("11.222.333/0001-81")).toBe("cnpj");
    expect(taxIdKind("12.ABC.345/01DE-35")).toBe("cnpj");
    expect(taxIdKind("12abc34501de35")).toBe("cnpj");
  });

  it("rejects wrong check digits, repeated digits and other lengths", () => {
    expect(taxIdKind("529.982.247-24")).toBeNull();
    expect(taxIdKind("111.111.111-11")).toBeNull();
    expect(taxIdKind("11.222.333/0001-80")).toBeNull();
    expect(taxIdKind("12.ABC.345/01DE-36")).toBeNull();
    expect(taxIdKind("123")).toBeNull();
    expect(taxIdKind("")).toBeNull();
  });

  it("normalizes and formats", () => {
    expect(normalizeTaxId("529.982.247-25")).toBe("52998224725");
    expect(formatTaxId("52998224725")).toBe("529.982.247-25");
    expect(formatTaxId("12ABC34501DE35")).toBe("12.ABC.345/01DE-35");
    expect(formatTaxId("P123")).toBe("P123");
  });
});
