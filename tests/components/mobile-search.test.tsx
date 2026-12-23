import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { MobileSearch } from "@/components/mobile-search";
import { renderWithIntl } from "../utils/render";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/features/documents/api", () => ({
  getPublicFeed: vi.fn(async () => ({ items: [] })),
}));

beforeEach(() => {
  push.mockClear();
  Element.prototype.scrollIntoView = vi.fn();
  renderWithIntl(
    <QueryClientProvider client={new QueryClient()}>
      <div className="background-header">
        <MobileSearch />
        <button type="button">Outro</button>
      </div>
    </QueryClientProvider>,
  );
});

it("opens from the button, filters, goes to the chosen row and closes", async () => {
  fireEvent.click(screen.getByRole("button", { name: "Buscar ou ir para" }));
  const field = await screen.findByRole("combobox");
  fireEvent.change(field, { target: { value: "tutoriais" } });
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
  fireEvent.click(screen.getByRole("option", { name: /Tutoriais/ }));
  expect(push).toHaveBeenCalledWith("/feed?type=tutorial");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("opens with ⌘K where the navbar has no room for the bar", async () => {
  fireEvent.keyDown(window, { key: "k", metaKey: true });
  expect(await screen.findByRole("dialog")).toBeInTheDocument();
});

it("gives way to another button of the navbar", async () => {
  fireEvent.click(screen.getByRole("button", { name: "Buscar ou ir para" }));
  await screen.findByRole("dialog");
  fireEvent.pointerDown(screen.getByText("Outro"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
