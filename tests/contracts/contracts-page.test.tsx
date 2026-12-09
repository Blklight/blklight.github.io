import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContractsPage } from "@/app/contracts/contracts-page";
import { renderWithIntl as render } from "../utils/render";

vi.mock("@/components/navbar", () => ({ Navbar: () => null }));

const hasApp = vi.hoisted(() => ({ value: false as boolean | null }));
vi.mock("@/features/apps/queries", () => ({ useHasApp: () => hasApp.value }));

const listEnabled = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock("@/features/contracts/queries", () => ({
  useContracts: (enabled: boolean) => {
    listEnabled.value = enabled;
    return { data: enabled ? [] : undefined, isPending: !enabled };
  },
  useContractsToSign: () => ({
    data: [
      {
        token: "t1",
        title: "Prestação de serviço",
        role: "contractor",
        partyId: "p1",
        author: { displayName: "Ana", username: "ana" },
      },
    ],
  }),
}));

describe("ContractsPage", () => {
  beforeEach(() => {
    hasApp.value = false;
  });

  it("without the app, keeps contracts to sign and offers to activate", () => {
    render(<ContractsPage />);
    expect(screen.getByRole("link", { name: /assinar/i })).toHaveAttribute(
      "href",
      "/c/t1",
    );
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /ative o app para escrever contratos/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ir para apps/i })).toHaveAttribute(
      "href",
      "/account/apps",
    );
    expect(screen.queryByRole("link", { name: /novo contrato/i })).toBeNull();
    expect(listEnabled.value).toBe(false);
  });

  it("with the app, lists the author's contracts", () => {
    hasApp.value = true;
    render(<ContractsPage />);
    expect(
      screen.getByRole("link", { name: /novo contrato/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /ir para apps/i })).toBeNull();
    expect(listEnabled.value).toBe(true);
  });
});
