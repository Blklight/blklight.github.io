import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull } from "@/features/books/api";
import { BookReader } from "@/features/books/reader/book-reader";

const markChapterRead = vi.fn(() => Promise.resolve());
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  markChapterRead: (...args: unknown[]) => markChapterRead(...(args as [])),
}));
vi.mock("next/font/google", () => ({
  Crimson_Pro: () => ({ variable: "font-crimson" }),
}));
vi.mock("@/features/dossier/api", () => ({
  getDocumentHtml: (_: string, slug: string) =>
    Promise.resolve(`<p>Texto de ${slug}</p>`),
}));

// jsdom lays nothing out: give the stage a landscape size so the book opens on a spread.
const sizes = ["clientWidth", "clientHeight"] as const;
const original = sizes.map((key) =>
  Object.getOwnPropertyDescriptor(HTMLElement.prototype, key),
);
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get: () => 1440,
  });
  Object.defineProperty(HTMLElement.prototype, "clientHeight", {
    configurable: true,
    get: () => 760,
  });
});
afterAll(() => {
  sizes.forEach((key, i) => {
    const descriptor = original[i];
    if (descriptor)
      Object.defineProperty(HTMLElement.prototype, key, descriptor);
  });
});

const person = { username: "ana", displayName: "Ana", avatarUrl: null };
const chapter = (n: number) => ({
  id: `c${n}`,
  kind: "chapter" as const,
  title: null,
  content: null,
  position: n,
  introText: null,
  outroText: null,
  document: {
    id: `d${n}`,
    title: `Título ${n}`,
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
  description: "Uma sinopse",
  coverImageUrl: null,
  slug: "um-livro",
  status: "published",
  author: person,
  category: null,
  tags: [],
  publishedAt: "2026-03-02T12:00:00Z",
  updatedAt: "2026-12-01T12:00:00Z",
  coverStyle: null,
  face: "serif" as BookFull["face"],
  chapters: [
    chapter(2),
    chapter(1),
    {
      id: "toc",
      kind: "toc",
      title: null,
      content: null,
      position: 0,
      introText: null,
      outroText: null,
      document: null,
    },
  ],
};

function setup(signedIn = true, preview = false) {
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <BookReader book={book} signedIn={signedIn} preview={preview} />
      </QueryClientProvider>
    </I18nProvider>,
  );
}

const counter = () => screen.getByText(/\/ \d+$/);
/** Text on the open pages (hidden copies and nearby leaves also hold it). */
const shown = (text: string) =>
  [...document.querySelectorAll(".bt-face[data-current]")].some((face) =>
    face.textContent?.includes(text),
  );
const open = async () =>
  fireEvent.click(await screen.findByRole("button", { name: "Abrir livro →" }));

describe("BookReader", () => {
  beforeEach(() => {
    localStorage.clear();
    markChapterRead.mockClear();
  });

  it("opens closed, on the cover", async () => {
    setup();
    await screen.findByRole("button", { name: "Abrir livro →" });
    expect(counter()).toHaveTextContent("1 / 5");
    expect(shown("Texto de doc-1")).toBe(false);
  });

  it("opens on the contents beside the first chapter, and marks a chapter read on its last page", async () => {
    setup();
    await open();
    expect(counter()).toHaveTextContent("2–3 / 5");
    expect(
      screen.getByRole("button", { name: /Título 1/ }),
    ).toBeInTheDocument();
    expect(shown("Texto de doc-1")).toBe(true);
    expect(
      screen.getAllByText(
        "Publicado em 2 de março de 2026 · atualizado em 1 de dezembro de 2026",
      )[0],
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(markChapterRead).toHaveBeenCalledWith("b1", "c1"),
    );
  });

  it("turns with the keyboard and jumps from the contents", async () => {
    setup();
    await open();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(counter()).toHaveTextContent("4–5 / 5");
    expect(shown("Texto de doc-2")).toBe(true);
    fireEvent.keyDown(window, { key: "Home" });
    expect(counter()).toHaveTextContent("1 / 5");
    fireEvent.click(screen.getByRole("button", { name: "Sumário" }));
    fireEvent.click(screen.getByRole("button", { name: /Título 2/ }));
    expect(counter()).toHaveTextContent("4–5 / 5");
  });

  it("switches to a page at a time and keeps the place", async () => {
    setup();
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Uma página" }));
    // The reader was on the first chapter's page, beside the contents.
    expect(counter()).toHaveTextContent(/^3 \/ 5$/);
    expect(localStorage.getItem("book-mode")).toBe("single");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(counter()).toHaveTextContent(/^4 \/ 5$/);
  });

  it("lets the reader enlarge the type and remembers it", async () => {
    setup();
    await open();
    const larger = screen.getByRole("button", { name: "Aumentar letra" });
    for (let i = 0; i < 4; i++) fireEvent.click(larger);
    expect(larger).toBeDisabled();
    expect(localStorage.getItem("book-text")).toBe("1.75");
    expect(counter()).toHaveTextContent("2–3 / 5");
  });

  it("does not record progress for an anonymous reader", async () => {
    setup(false);
    await open();
    await waitFor(() => expect(shown("Texto de doc-1")).toBe(true));
    expect(markChapterRead).not.toHaveBeenCalled();
  });

  it("previews a draft without keeping the reading place or progress", async () => {
    setup(true, true);
    expect(
      screen.getByRole("link", { name: "← Mesa do livro" }),
    ).toHaveAttribute("href", "/editar/livro/b1");
    await open();
    expect(shown("Texto de doc-1")).toBe(true);
    await new Promise((r) => setTimeout(r, 50));
    expect(markChapterRead).not.toHaveBeenCalled();
    expect(localStorage.getItem("book-place:b1")).toBeNull();
  });

  it("closes on the back cover with the blurb", async () => {
    setup();
    await open();
    fireEvent.keyDown(window, { key: "End" });
    await waitFor(() => expect(shown("Uma sinopse")).toBe(true));
  });

  it("sets the text in the book's face", async () => {
    book.face = "mono";
    setup();
    await open();
    expect(
      document.querySelector(".bt-flow")?.closest("[data-face]"),
    ).toHaveAttribute("data-face", "mono");
    book.face = "serif";
  });
});
