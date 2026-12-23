import { screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { AppFooter } from "@/components/app-footer";
import { QueryProvider } from "@/components/query-provider";
import { useAuthStore } from "@/store/useAuthStore";
import { renderWithIntl } from "../utils/render";

const initial = useAuthStore.getState();
afterEach(() => useAuthStore.setState(initial, true));

const links = () => {
  renderWithIntl(
    <QueryProvider>
      <AppFooter />
    </QueryProvider>,
  );
  return within(screen.getByRole("navigation", { name: "Conta" }))
    .getAllByRole("link")
    .map((a) => a.getAttribute("href"));
};

it("sends a visitor to sign in", () => {
  expect(links()).toEqual(["/auth", "/auth?mode=register"]);
});

it("sends a member to their own pages, and to the notebook only with the app", () => {
  useAuthStore.setState({
    isAuthenticated: true,
    user: { username: "ana" } as never,
  });
  expect(links()).toEqual(["/dashboard", "/write", "/ana", "/account"]);
});
