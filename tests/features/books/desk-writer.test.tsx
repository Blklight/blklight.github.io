import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull, BookSection } from "@/features/books/api";
import { SectionWriter } from "@/features/books/desk/section-writer";

const calls: string[] = [];
const updateChapter = vi.fn((..._args: unknown[]) => {
  calls.push("save");
  return Promise.resolve();
});
const push = vi.fn((_url: string) => calls.push("go"));
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  updateChapter: (...args: unknown[]) => updateChapter(...args),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
vi.mock("next/font/google", () => ({
  Crimson_Pro: () => ({ variable: "font-crimson" }),
}));

const section = (id: string, position: number, title: string): BookSection => ({
  id,
  kind: "chapter",
  title,
  content: null,
  position,
  introText: null,
  outroText: null,
  document: null,
});
const book: BookFull = {
  id: "b1",
  title: "Um livro",
  description: null,
  coverImageUrl: null,
  slug: "um-livro",
  status: "draft",
  author: { username: "ana", displayName: "Ana Ribeiro", avatarUrl: null },
  category: null,
  tags: [],
  publishedAt: null,
  updatedAt: "2026-12-01T12:00:00Z",
  coverStyle: null,
  face: "serif",
  chapters: [
    section("s1", 0, "Primeiro"),
    section("s2", 1, "Segundo"),
    section("s3", 2, "Terceiro"),
  ],
};

const writer = () =>
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <SectionWriter
          book={book}
          section={book.chapters[1]}
          onSaveState={() => {}}
        />
      </QueryClientProvider>
    </I18nProvider>,
  );

describe("SectionWriter", () => {
  beforeEach(() => {
    calls.length = 0;
    updateChapter.mockClear();
    push.mockClear();
  });

  it("opens the section full screen with a way back to the desk", () => {
    writer();
    expect(
      screen.getByRole("textbox", { name: "Título da seção" }),
    ).toHaveValue("Segundo");
    expect(screen.getByRole("link", { name: /Mesa/ })).toHaveAttribute(
      "href",
      "/editar/livro/b1",
    );
    expect(screen.getByText("Capítulo 2")).toBeInTheDocument();
  });

  it("saves the title before going to the next section", async () => {
    writer();
    fireEvent.change(screen.getByRole("textbox", { name: "Título da seção" }), {
      target: { value: "Segundo, revisto" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Próxima/ }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/editar/livro/b1?secao=s3"),
    );
    expect(updateChapter).toHaveBeenCalledWith(
      "b1",
      "s2",
      expect.objectContaining({ title: "Segundo, revisto" }),
    );
    expect(calls).toEqual(["save", "go"]);
  });

  it("keeps the book's blocks in the top bar", async () => {
    writer();
    const bar = await screen.findByRole("toolbar", { name: /formata/i });
    expect(
      within(bar).getByRole("button", { name: "Divisória" }),
    ).toBeInTheDocument();
    expect(
      within(bar).getByRole("button", { name: "Citação" }),
    ).toBeInTheDocument();
    expect(
      within(bar).queryByRole("button", { name: "Bloco de código" }),
    ).not.toBeInTheDocument();
  });
});
