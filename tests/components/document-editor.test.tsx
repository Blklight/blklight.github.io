import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it, vi } from "vitest";
import { DocumentEditor } from "@/components/escrever/document-editor";
import ptBr from "@/i18n/messages/pt-br.json";
import { apiClient } from "@/lib/api-client";
import type { MyDocumentDetail } from "@/types/api.types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/edit/d1",
}));
vi.mock("@/components/navbar", () => ({ Navbar: () => null }));
vi.mock("@/lib/api-client", () => ({
  apiClient: {
    get: vi.fn(() => new Promise(() => {})),
    patch: vi.fn(() => new Promise(() => {})),
  },
}));

afterEach(() => vi.useRealTimers());

it("does not save a document that was only opened", async () => {
  vi.useFakeTimers();
  // As the API stores it when it was not written in this editor: no textAlign.
  const saved = {
    id: "d1",
    title: "Rascunho",
    status: "draft",
    typeName: "article",
    content: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Duas palavras" }],
        },
      ],
    },
  } as unknown as MyDocumentDetail;
  render(
    <NextIntlClientProvider locale="pt-br" messages={ptBr}>
      <QueryClientProvider client={new QueryClient()}>
        <DocumentEditor initialValues={saved} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
  await act(() => vi.advanceTimersByTimeAsync(4000));

  expect(screen.getByText("Duas palavras")).toBeInTheDocument();
  expect(screen.getByText("2 palavras")).toBeInTheDocument();
  expect(apiClient.patch).not.toHaveBeenCalled();
});
