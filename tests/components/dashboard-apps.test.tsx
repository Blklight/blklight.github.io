import { screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import DashboardPage from "@/app/dashboard/page";
import { QueryProvider } from "@/components/query-provider";
import messages from "@/i18n/messages/pt-br.json";
import { apiClient } from "@/lib/api-client";
import { renderWithIntl } from "../utils/render";

vi.mock("@/lib/api-client", async (original) => ({
  ...(await original<typeof import("@/lib/api-client")>()),
  apiClient: { get: vi.fn() },
}));
vi.mock("@/components/navbar", () => ({ Navbar: () => null }));
vi.mock("@/components/require-auth", () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
}));

it("lists only the active apps that have screens, without what they do", async () => {
  const app = (slug: string) => ({ id: slug, slug, name: slug });
  vi.mocked(apiClient.get).mockImplementation(async (url) => {
    if (url !== "/api/v1/platform-apps/me") throw new Error("offline");
    return { data: { data: [app("publisher"), app("reader")] } };
  });
  renderWithIntl(
    <QueryProvider>
      <DashboardPage />
    </QueryProvider>,
  );
  const apps = within(screen.getByRole("region", { name: "Seus apps" }));
  expect(await apps.findByRole("link", { name: "Editorial" })).toHaveAttribute(
    "href",
    "/write",
  );
  const items = apps.getAllByRole("listitem");
  expect(items).toHaveLength(1);
  expect(items[0]).not.toHaveTextContent(messages.apps.publisher.description);
});

it("opens on the newest draft and marks only what is not published", async () => {
  const doc = (id: string, status: string) => ({
    id,
    slug: id,
    title: id,
    status,
    typeName: "article",
    updatedAt: "2026-12-01T12:00:00.000Z",
  });
  vi.mocked(apiClient.get).mockImplementation(async (url) => {
    if (!url.startsWith("/api/v1/documents/me")) throw new Error("offline");
    return {
      data: {
        data: [
          doc("Um", "draft"),
          doc("Dois", "published"),
          doc("Três", "draft"),
        ],
      },
    };
  });
  renderWithIntl(
    <QueryProvider>
      <DashboardPage />
    </QueryProvider>,
  );
  expect(
    await screen.findByRole("heading", { level: 2, name: "Um" }),
  ).toBeInTheDocument();
  const texts = within(screen.getByRole("region", { name: "Seus textos" }));
  expect(texts.getByRole("link", { name: /Dois/ })).not.toHaveTextContent(
    "Publicado",
  );
  expect(texts.getByRole("link", { name: /Três/ })).toHaveTextContent(
    "Rascunho",
  );
  expect(texts.queryByRole("link", { name: /^Um/ })).toBeNull();
});
