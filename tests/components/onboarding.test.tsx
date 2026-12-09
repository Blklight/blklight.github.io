import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it, vi } from "vitest";
import { AppsStep } from "@/components/onboarding/apps-step";
import { WelcomeStep } from "@/components/onboarding/welcome-step";
import { apiClient } from "@/lib/api-client";
import type { PlatformApp } from "@/types/api.types";
import { renderWithIntl as render } from "../utils/render";

vi.mock("@/components/Grainient", () => ({ default: () => null }));
vi.mock("@/lib/api-client", () => ({ apiClient: { post: vi.fn() } }));

const app = (slug: string, name: string): PlatformApp => ({
  id: slug,
  slug,
  name,
  description: null,
  accessMode: "open",
  iconUrl: null,
  tagline: null,
  category: null,
  isActive: true,
  createdAt: "",
});

describe("WelcomeStep username", () => {
  function renderStep(onNext = vi.fn()) {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <WelcomeStep username="" onNext={onNext} needsUsername />
      </QueryClientProvider>,
    );
    return onNext;
  }

  it("validates the username before calling the API", async () => {
    renderStep();
    await userEvent.type(screen.getByLabelText("Username"), "ab");
    await userEvent.click(
      screen.getByRole("button", { name: /salvar e continuar/i }),
    );
    expect(
      await screen.findByText("Use pelo menos 3 caracteres"),
    ).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it("shows the API field error and does not advance", async () => {
    vi.mocked(apiClient.post).mockRejectedValueOnce(
      new AxiosError("conflict", "409", undefined, undefined, {
        status: 409,
        statusText: "Conflict",
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { error: { fields: { username: "Username já em uso" } } },
      }),
    );
    const onNext = renderStep();
    await userEvent.type(screen.getByLabelText("Username"), "julian");
    await userEvent.click(
      screen.getByRole("button", { name: /salvar e continuar/i }),
    );
    expect(await screen.findByText("Username já em uso")).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
  });
});

describe("AppsStep", () => {
  it("only continues after a selection and returns the chosen slugs", async () => {
    const onConfirm = vi.fn();
    render(
      <AppsStep
        apps={[app("publisher", "Publisher"), app("reader", "Reader")]}
        initial={[]}
        onConfirm={onConfirm}
        onBack={vi.fn()}
      />,
    );
    const next = screen.getByRole("button", { name: /continuar/i });
    expect(next).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Publisher" }));
    expect(screen.getByRole("button", { name: "Publisher" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(next);
    expect(onConfirm).toHaveBeenCalledWith(["publisher"]);
  });

  it("keeps apps marked as em breve out of the selection", async () => {
    render(
      <AppsStep
        apps={[app("publisher", "Publisher"), app("reader", "Reader")]}
        initial={["reader"]}
        onConfirm={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    const reader = screen.getByRole("button", { name: "Reader" });
    expect(reader).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(reader);
    expect(reader).not.toHaveAttribute("aria-pressed");
    expect(screen.getByRole("button", { name: /continuar/i })).toBeDisabled();
  });

  it("names paired apps on the back of the card, even ones not offered here", () => {
    render(
      <AppsStep
        apps={[
          app("contracts", "Contracts & signatures"),
          { ...app("invoices", "Invoices"), accessMode: "beta" },
        ]}
        initial={[]}
        onConfirm={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Contracts & signatures" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Invoices" })).toBeNull();
    expect(screen.getByText("Combina com")).toBeInTheDocument();
    expect(screen.getByText("Invoices")).toBeInTheDocument();
  });
});
