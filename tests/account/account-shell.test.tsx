import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccountShell } from "@/features/account/components/account-shell";
import { renderWithIntl } from "../utils/render";

vi.mock("next/navigation", () => ({
  usePathname: () => "/account/privacy",
}));

describe("AccountShell", () => {
  it("groups the sections and marks the current one", () => {
    renderWithIntl(
      <QueryClientProvider client={new QueryClient()}>
        <AccountShell>
          <p>panel</p>
        </AccountShell>
      </QueryClientProvider>,
    );
    expect(screen.getByText("Conta")).toBeInTheDocument();
    expect(screen.getByText("Plataforma")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacidade" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Segurança" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});
