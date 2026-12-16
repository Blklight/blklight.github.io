import { screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import NotebookLayout from "@/app/notebook/layout";
import { renderWithIntl } from "../utils/render";

vi.mock("next-intl/server", () => ({ getTranslations: vi.fn() }));
vi.mock("@/components/navbar", () => ({ Navbar: () => null }));
vi.mock("@/components/require-auth", () => ({
  RequireAuth: ({ children }: { children: ReactNode }) => children,
}));
const hasApp = vi.hoisted(() => ({ value: false as boolean | null }));
vi.mock("@/features/apps/queries", () => ({ useHasApp: () => hasApp.value }));

describe("notebook gate", () => {
  it.each([false, null])("keeps the pages closed when the app is %s", (v) => {
    hasApp.value = v;
    renderWithIntl(<NotebookLayout>minhas páginas</NotebookLayout>);
    expect(screen.queryByText("minhas páginas")).toBeNull();
    const activate = screen.queryByRole("link", { name: /ir para apps/i });
    if (v === null) expect(activate).toBeNull();
    else expect(activate).toHaveAttribute("href", "/account/apps");
  });

  it("opens the pages with the app", () => {
    hasApp.value = true;
    renderWithIntl(<NotebookLayout>minhas páginas</NotebookLayout>);
    expect(screen.getByText("minhas páginas")).toBeInTheDocument();
  });
});
