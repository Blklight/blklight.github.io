import { describe, expect, it } from "vitest";
import {
  buildMailto,
  formatCurrency,
  formatHours,
} from "@/features/invoices/format";

describe("format", () => {
  it("formats cents as BRL", () => {
    expect(formatCurrency(123456)).toBe("R$ 1.234,56");
  });

  it("formats hours with one decimal", () => {
    expect(formatHours(9.6)).toBe("9,6h");
    expect(formatHours(8)).toBe("8h");
  });

  it("builds a mailto with encoded subject and body", () => {
    expect(
      buildMailto({
        to: "a@b.com",
        subject: "Orçamento #10 & cia",
        body: "Link: https://x/f/abc?a=1",
      }),
    ).toBe(
      "mailto:a%40b.com?subject=Or%C3%A7amento%20%2310%20%26%20cia&body=Link%3A%20https%3A%2F%2Fx%2Ff%2Fabc%3Fa%3D1",
    );
  });
});
