import { fireEvent, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import AppsPage from "@/app/account/apps/page";
import { renderWithIntl } from "../utils/render";

vi.mock("@/components/navbar", () => ({ Navbar: () => null }));
vi.mock("@/components/require-auth", () => ({
  RequireAuth: ({ children }: { children: ReactNode }) => children,
}));

const mutate = vi.fn();
const catalogApp = (slug: string) => ({
  id: `app_${slug}`,
  slug,
  name: slug,
  description: null,
  accessMode: "open",
  iconUrl: null,
  tagline: null,
  category: null,
  isActive: true,
  createdAt: "",
});
vi.mock("@/features/apps/queries", () => ({
  useAppCatalog: () => ({
    data: [catalogApp("invoices"), catalogApp("contracts")],
    isPending: false,
  }),
  useMyApps: () => ({
    data: [
      {
        id: "ua_1",
        appId: "app_invoices",
        slug: "invoices",
        name: "Invoices",
        description: null,
        activatedAt: "",
      },
    ],
    isPending: false,
  }),
  useToggleApp: () => ({ mutate, isPending: false }),
}));

describe("account apps", () => {
  it("deactivates by the activation id and activates by slug", () => {
    renderWithIntl(<AppsPage />);
    fireEvent.click(screen.getByRole("button", { name: "Desativar" }));
    expect(mutate).toHaveBeenLastCalledWith(
      { slug: "invoices", appId: "ua_1", active: true },
      expect.anything(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Ativar" }));
    expect(mutate).toHaveBeenLastCalledWith(
      { slug: "contracts", appId: "app_contracts", active: false },
      expect.anything(),
    );
  });
});
