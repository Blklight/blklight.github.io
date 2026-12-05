import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull } from "@/features/books/api";
import { BookReader } from "@/features/books/reader/book-reader";

const markChapterRead = vi.fn(() => Promise.resolve());
vi.mock("@/features/books/api", () => ({
  markChapterRead: (...args: unknown[]) => markChapterRead(...(args as [])),
}));
vi.mock("@/features/dossier/api", () => ({
  getDocumentHtml: (_: string, slug: string) =>
    Promise.resolve(`<p>Texto de ${slug}</p>`),
}));

const person = { username: "ana", displayName: "Ana", avatarUrl: null };
const chapter = (n: number) => ({
  id: `c${n}`,
  position: n,
  introText: n === 1 ? "Abertura" : null,
  outroText: null,
  document: {
    id: `d${n}`,
    title: `Capítulo título ${n}`,
    abstract: null,
    slug: `doc-${n}`,
    typeName: "article",
    publishedAt: null,
    author: person,
  },
});
const book: BookFull = {
  id: "b1",
  title: "Um livro",
  description: null,
  coverImageUrl: null,
  slug: "um-livro",
  status: "published",
  author: person,
  category: null,
  tags: [],
  chapters: [chapter(2), chapter(1)],
};

function setup(signedIn = true) {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <BookReader book={book} signedIn={signedIn} />
      </QueryClientProvider>
    </I18nProvider>,
  );
}

describe("BookReader", () => {
  beforeEach(() => {
    localStorage.clear();
    markChapterRead.mockClear();
  });

  it("opens on the first chapter, in reading order", async () => {
    setup();
    expect(
      await screen.findByRole("region", { name: "Capítulo título 1" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Texto de doc-1")).toBeInTheDocument();
    expect(screen.getByText("Abertura")).toBeInTheDocument();
    expect(screen.getByText("Página 1 de 1")).toBeInTheDocument();
  });

  it("marks a chapter read on its last page and turns to the next with the keyboard", async () => {
    setup();
    await screen.findByText("Texto de doc-1");
    await waitFor(() =>
      expect(markChapterRead).toHaveBeenCalledWith("b1", "c1"),
    );
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(await screen.findByText("Texto de doc-2")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Próxima página" }),
    ).toBeDisabled();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(await screen.findByText("Texto de doc-1")).toBeInTheDocument();
  });

  it("does not record progress for an anonymous reader", async () => {
    setup(false);
    await screen.findByText("Texto de doc-1");
    expect(markChapterRead).not.toHaveBeenCalled();
  });

  it("reopens where the reader stopped", async () => {
    localStorage.setItem(
      "book-place:b1",
      JSON.stringify({ chapterId: "c2", fraction: 0 }),
    );
    setup();
    expect(await screen.findByText("Texto de doc-2")).toBeInTheDocument();
  });
});
