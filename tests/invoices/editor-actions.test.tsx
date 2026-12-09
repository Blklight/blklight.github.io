import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvoiceEditorPage } from "@/app/invoices/[id]/invoice-editor";
import type { BrandProfile, Invoice } from "@/features/invoices/types";
import { renderWithIntl } from "../utils/render";

const mutate = vi.fn();
let current: Invoice;

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "1" }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/features/invoices/queries", () => ({
  useInvoice: () => ({ data: current, isError: false }),
  useBrand: () => ({ data: brand }),
  useClients: () => ({ data: [] }),
  useInvoiceMutation: () => ({ mutate, isPending: false }),
}));
const contractsApp = vi.hoisted(() => ({ active: true }));
vi.mock("@/features/apps/queries", () => ({
  useHasApp: () => contractsApp.active,
}));
vi.mock("@/features/invoices/owner", () => ({
  useCanManage: () => true,
  useOwnerContracts: () => [],
}));
vi.mock("@/features/invoices/components/ui", async (importActual) => ({
  ...(await importActual<object>()),
  InvoicesShell: ({ children }: { children: ReactNode }) => children,
}));

const brand: BrandProfile = {
  logoUrl: null,
  businessName: "Estúdio",
  taxId: "",
  email: "",
  phone: "",
  address: "",
  paymentInstructions: "",
  pixKey: "",
  pixCity: "",
  defaultTerms: "",
  footerNote: "",
  defaultHourlyRateCents: 5000,
  currency: "BRL",
  paperTexture: "none",
  showComplexity: false,
  showContingency: false,
};

const invoice = (patch: Partial<Invoice>): Invoice => ({
  id: "1",
  owner: "me",
  kind: "invoice",
  status: "sent",
  number: 1,
  clientId: "c",
  projectName: "App",
  description: "",
  contingencyPct: 0,
  discountType: "percent",
  discountValue: 0,
  taxLabel: "",
  taxPct: 0,
  taxMode: "add",
  hoursPerDay: 8,
  currency: "BRL",
  issueDate: "2026-11-01",
  dueDate: "2099-12-01",
  validUntil: "2099-12-01",
  terms: "",
  notes: "",
  items: [
    {
      id: "i",
      type: "fixed",
      name: "Logo",
      hours: 0,
      complexity: "medium",
      quantity: 1,
      unitPriceCents: 100000,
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
  clientSnapshot: {
    id: "c",
    name: "Ana",
    email: "",
    taxId: "",
    address: "",
    notes: "",
  },
  brandSnapshot: null,
  totalCentsSnapshot: 100000,
  sentAt: null,
  viewedAt: null,
  decidedAt: null,
  paidAt: null,
  createdAt: "",
  updatedAt: "",
  ...patch,
});

const primaryNames = () =>
  ["Gerar link", "Gerar fatura", "Marcar como paga"].filter((name) =>
    screen.queryByRole("button", { name }),
  );

describe("invoice editor actions", () => {
  beforeEach(() => {
    mutate.mockClear();
    contractsApp.active = true;
  });

  it("a draft offers only 'Gerar link' and shows the form", () => {
    current = invoice({ status: "draft", publicToken: null });
    renderWithIntl(<InvoiceEditorPage />);
    expect(primaryNames()).toEqual(["Gerar link"]);
    expect(
      screen.getByRole("textbox", { name: "Projeto" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Escrever um contrato" }),
    ).toBeInTheDocument();
  });

  it("without the contracts app, points to it instead of writing contracts", () => {
    current = invoice({ status: "draft", publicToken: null });
    contractsApp.active = false;
    renderWithIntl(<InvoiceEditorPage />);
    expect(screen.getByRole("link", { name: "ative o app" })).toHaveAttribute(
      "href",
      "/account/apps",
    );
    expect(
      screen.queryByRole("link", { name: "Escrever um contrato" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /gerar contrato/i }),
    ).toBeNull();
  });

  it("an approved quote offers only 'Gerar fatura'", () => {
    current = invoice({ kind: "quote", status: "approved" });
    renderWithIntl(<InvoiceEditorPage />);
    expect(primaryNames()).toEqual(["Gerar fatura"]);
  });

  it("a locked invoice drops the form and asks before marking paid", async () => {
    current = invoice({ status: "sent" });
    renderWithIntl(<InvoiceEditorPage />);
    expect(screen.queryByRole("textbox", { name: "Projeto" })).toBeNull();
    expect(primaryNames()).toEqual(["Marcar como paga"]);

    await userEvent.click(
      screen.getByRole("button", { name: "Marcar como paga" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(mutate).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Marcar como paga" }),
    );
    expect(mutate).toHaveBeenCalledWith("paid", expect.anything());
  });

  it("asks before 'Gerar link' locks the draft", async () => {
    current = invoice({ status: "draft", publicToken: null });
    renderWithIntl(<InvoiceEditorPage />);
    await userEvent.click(screen.getByRole("button", { name: "Gerar link" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(mutate).not.toHaveBeenCalledWith(undefined, expect.anything());

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Gerar link" }),
    );
    expect(mutate).toHaveBeenCalledWith(undefined, expect.anything());
  });
});
