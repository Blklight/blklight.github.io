import { describe, expect, it } from "vitest";
import { contractFromInvoice } from "@/features/contracts/from-invoice";
import { EMPTY_BRAND } from "@/features/invoices/api";
import type { Client, Invoice } from "@/features/invoices/types";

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

const t = (key: string, values?: Record<string, string | number>) =>
  values ? `${key}:${JSON.stringify(values)}` : key;

const client: Client = {
  id: "c",
  name: "Acme",
  email: "a@acme.test",
  taxId: "529.982.247-25",
  address: "Rua 1",
  notes: "",
};

describe("contractFromInvoice", () => {
  it("fills parties, value, terms and dates from the invoice", () => {
    const brand = {
      ...EMPTY_BRAND,
      businessName: "Studio",
      taxId: "11.222.333/0001-81",
    };
    const draft = contractFromInvoice(
      invoice({ terms: "50% na entrada", validUntil: "2026-12-20" }),
      brand,
      client,
      t,
    );
    expect(draft.title).toBe('title:{"project":"App"}');
    expect(draft.fields.parties.map((p) => [p.role, p.name])).toEqual([
      ["contractor", "Studio"],
      ["client", "Acme"],
    ]);
    expect(draft.fields).toMatchObject({
      amountCents: 57600,
      currency: "BRL",
      paymentTerms: "50% na entrada",
      endsAt: "2026-12-01",
      signBy: "2026-12-20",
    });
    const json = JSON.stringify(draft.content);
    expect(json).toContain("Backend");
    expect(json).toContain("576,00");
    expect(json).toContain("50% na entrada");
  });

  it("works without client or brand name", () => {
    const draft = contractFromInvoice(invoice(), EMPTY_BRAND, null, t);
    expect(draft.fields.parties).toHaveLength(1);
    expect(draft.fields.parties[0].name).toBe("contractorFallback");
    expect(JSON.stringify(draft.content)).toContain("clientFallback");
  });
});
