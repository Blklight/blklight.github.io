import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull } from "@/features/books/api";
import { CoverStudio } from "@/features/books/editor/cover-studio";
import { SectionRail } from "@/features/books/editor/section-rail";

const reorderChapters = vi.fn(() => Promise.resolve());
const updateBook = vi.fn(() => Promise.resolve());
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  reorderChapters: (...args: unknown[]) => reorderChapters(...(args as [])),
  updateBook: (...args: unknown[]) => updateBook(...(args as [])),
}));
vi.mock("next/font/google", () => ({
  Crimson_Pro: () => ({ variable: "font-crimson" }),
}));

const person = { username: "ana", displayName: "Ana", avatarUrl: null };
const section = (
  id: string,
  kind: BookFull["chapters"][number]["kind"],
  position: number,
  title: string | null = null,
) => ({
  id,
  kind,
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
  author: person,
  category: null,
  tags: [],
  coverStyle: null,
  chapters: [
    section("s2", "chapter", 2, "Primeiro"),
    section("s0", "dedication", 0),
    section("s1", "toc", 1),
  ],
};

const wrap = (ui: React.ReactNode) =>
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
    </I18nProvider>,
  );

describe("book desk", () => {
  beforeEach(() => {
    reorderChapters.mockClear();
    updateBook.mockClear();
  });

  it("lists the sections in reading order and moves the contents down", async () => {
    const run = vi.fn((edit: () => Promise<unknown>) =>
      edit().then(() => undefined),
    );
    wrap(
      <SectionRail
        book={book}
        pane="details"
        onPane={() => {}}
        onAdd={() => {}}
        onAddPublished={() => {}}
        onRemove={() => {}}
        run={run}
      />,
    );
    const rows = screen
      .getAllByRole("button", { name: /^Tirar .* do livro$/ })
      .map((b) => b.getAttribute("aria-label"));
    expect(rows).toEqual([
      "Tirar Dedicatória do livro",
      "Tirar Sumário do livro",
      "Tirar Primeiro do livro",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Descer Sumário" }));
    await waitFor(() =>
      expect(reorderChapters).toHaveBeenCalledWith("b1", ["s0", "s2", "s1"]),
    );
  });

  it("offers each section kind, and the contents only when the book has none", () => {
    const onAdd = vi.fn();
    wrap(
      <SectionRail
        book={book}
        pane="details"
        onPane={() => {}}
        onAdd={onAdd}
        onAddPublished={() => {}}
        onRemove={() => {}}
        run={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Adicionar seção" }));
    expect(
      screen.queryByRole("menuitem", { name: "Sumário" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Agradecimentos" }));
    expect(onAdd).toHaveBeenCalledWith("acknowledgements");
  });

  it("saves the cover's look a moment after the last choice", async () => {
    wrap(<CoverStudio book={book} onSaveState={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "No alto" }));
    fireEvent.click(screen.getByRole("button", { name: "Mata" }));
    expect(screen.getByRole("button", { name: "Mata" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await waitFor(
      () =>
        expect(updateBook).toHaveBeenCalledWith("b1", {
          coverImageUrl: null,
          coverStyle: { layout: "top", palette: "forest" },
        }),
      { timeout: 2000 },
    );
    expect(updateBook).toHaveBeenCalledTimes(1);
  });
});
