import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull, BookSection } from "@/features/books/api";
import { CatalogCard } from "@/features/books/desk/catalog-card";
import { Flatplan, sectionBands } from "@/features/books/desk/flatplan";
import { useBookSave } from "@/features/books/desk/use-book-save";

const reorderChapters = vi.fn(() => Promise.resolve());
const updateBook = vi.fn((..._args: unknown[]) => Promise.resolve());
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  reorderChapters: (...args: unknown[]) => reorderChapters(...(args as [])),
  updateBook: (...args: unknown[]) => updateBook(...args),
}));
vi.mock("@/features/documents/queries", () => ({
  useCategories: () => ({ data: [{ id: "cat1", name: "Arte" }] }),
}));

const section = (
  id: string,
  kind: BookSection["kind"],
  position: number,
  title: string | null = null,
): BookSection => ({
  id,
  kind,
  title,
  content: null,
  position,
  introText: null,
  outroText: null,
  document: null,
});
const book = (chapters: BookSection[]): BookFull => ({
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
  chapters,
});
const withToc = book([
  section("s2", "chapter", 2, "Primeiro"),
  section("s0", "dedication", 0),
  section("s1", "toc", 1),
]);

const wrap = (ui: React.ReactNode) =>
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
    </I18nProvider>,
  );

const flatplan = (b: BookFull, onAdd = vi.fn()) =>
  wrap(
    <Flatplan
      book={b}
      run={(edit) => edit().then(() => undefined)}
      onOpen={() => {}}
      onAdd={onAdd}
      onAddPublished={() => {}}
      onRemove={() => {}}
    />,
  );

describe("sectionBands", () => {
  it("splits the book around its chapters", () => {
    const kinds: BookSection["kind"][] = [
      "dedication",
      "toc",
      "chapter",
      "epigraph",
      "chapter",
      "about",
    ];
    expect(sectionBands(kinds.map((k, i) => section(`x${i}`, k, i)))).toEqual([
      "front",
      "front",
      "body",
      "body",
      "body",
      "back",
    ]);
  });
});

describe("Flatplan", () => {
  beforeEach(() => {
    reorderChapters.mockClear();
    updateBook.mockClear();
  });

  it("moves a page with the keyboard", async () => {
    flatplan(withToc);
    const toc = screen.getByRole("button", { name: /^Sumário/ });
    fireEvent.keyDown(toc, { key: "ArrowRight", altKey: true });
    fireEvent.keyDown(toc, { key: "ArrowRight", altKey: true });
    await waitFor(() =>
      expect(reorderChapters).toHaveBeenLastCalledWith("b1", [
        "s0",
        "s2",
        "s1",
      ]),
    );
    expect(reorderChapters).toHaveBeenCalledTimes(1);
  });

  it("offers the contents only when the book has none", () => {
    const onAdd = vi.fn();
    flatplan(withToc, onAdd);
    fireEvent.click(screen.getByRole("button", { name: "Nova página" }));
    expect(
      screen.queryByRole("menuitem", { name: "Sumário" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Agradecimentos" }));
    expect(onAdd).toHaveBeenCalledWith("acknowledgements");
  });

  it("offers the contents again once it is removed", () => {
    flatplan(book([section("s2", "chapter", 0, "Primeiro")]));
    fireEvent.click(screen.getByRole("button", { name: "Nova página" }));
    expect(
      screen.getByRole("menuitem", { name: "Sumário" }),
    ).toBeInTheDocument();
  });
});

describe("CatalogCard", () => {
  beforeEach(() => updateBook.mockClear());
  function Card() {
    const { save } = useBookSave(withToc, () => {});
    return (
      <CatalogCard
        book={withToc}
        save={save}
        blockers={[]}
        onDelete={() => {}}
      />
    );
  }
  const card = () => wrap(<Card />);

  it("credits the author as a catalogue card does", () => {
    card();
    expect(screen.getByText(/Ribeiro, Ana\./)).toBeInTheDocument();
  });

  it("saves the book's face", async () => {
    card();
    fireEvent.click(screen.getByRole("button", { name: "Mono" }));
    await waitFor(
      () => expect(updateBook).toHaveBeenCalledWith("b1", { face: "mono" }),
      { timeout: 1500 },
    );
  });

  it("refuses an address with spaces or capitals", async () => {
    card();
    fireEvent.click(screen.getByRole("button", { name: /Editar endereço/ }));
    const input = screen.getByRole("textbox", { name: "Endereço do livro" });
    fireEvent.change(input, { target: { value: "Com Espaço" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 900));
    expect(updateBook).not.toHaveBeenCalled();
  });

  it("puts the address back when the server refuses it", async () => {
    updateBook.mockImplementationOnce(() => Promise.reject(new Error("409")));
    card();
    fireEvent.click(screen.getByRole("button", { name: /Editar endereço/ }));
    const input = screen.getByRole("textbox", { name: "Endereço do livro" });
    fireEvent.change(input, { target: { value: "tomado" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(updateBook).toHaveBeenCalledWith("b1", { slug: "tomado" });
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("um-livro")).toBeInTheDocument();
  });
});
