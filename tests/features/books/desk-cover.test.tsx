import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull } from "@/features/books/api";
import { CoverControls } from "@/features/books/desk/cover-controls";
import { JacketEditor } from "@/features/books/desk/jacket-editor";
import { useBookSave } from "@/features/books/desk/use-book-save";
import type { CoverStyle } from "@/types/api.types";

const updateBook = vi.fn((..._args: unknown[]) => Promise.resolve());
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  updateBook: (...args: unknown[]) => updateBook(...args),
}));
vi.mock("next/font/google", () => ({
  Crimson_Pro: () => ({ variable: "font-crimson" }),
}));

const book = (coverStyle: CoverStyle | null = null): BookFull => ({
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
  coverStyle,
  face: "serif",
  chapters: [],
});

const wrap = (ui: React.ReactNode) =>
  render(
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>
    </I18nProvider>,
  );

function Desk({ b }: { b: BookFull }) {
  const { save } = useBookSave(b, () => {});
  return <JacketEditor book={b} save={save} />;
}

function Controls({ onChange }: { onChange: (s: CoverStyle) => void }) {
  const [style, setStyle] = useState<CoverStyle>({ mode: "plain" });
  return (
    <CoverControls
      style={style}
      title="Um livro"
      hasImage={false}
      onChange={(next) => {
        setStyle(next);
        onChange(next);
      }}
      onPickImage={() => {}}
    />
  );
}

describe("book desk cover", () => {
  beforeEach(() => updateBook.mockClear());

  it("edits the title on the cover itself", async () => {
    wrap(<Desk b={book()} />);
    fireEvent.click(screen.getByRole("button", { name: /Capa · título/ }));
    const input = screen.getByRole("textbox", { name: "Título do livro" });
    fireEvent.change(input, { target: { value: "Novo título" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(
      () =>
        expect(updateBook).toHaveBeenCalledWith(
          "b1",
          expect.objectContaining({ title: "Novo título" }),
        ),
      { timeout: 1500 },
    );
  });

  it("picks a model and its options", () => {
    const onChange = vi.fn();
    wrap(<Controls onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Modelos" }));
    fireEvent.click(screen.getByRole("button", { name: "Faixa" }));
    fireEvent.click(screen.getByRole("button", { name: "Diagonal" }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        mode: "model",
        model: "band",
        bandDirection: "diagonal",
      }),
    );
  });

  it("marks textures and places the logo", () => {
    const onChange = vi.fn();
    wrap(<Controls onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Grão" }));
    fireEvent.click(screen.getByRole("button", { name: "Véu" }));
    fireEvent.click(screen.getByRole("button", { name: "Grão" }));
    fireEvent.click(screen.getByRole("button", { name: "Canto" }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ textures: ["veil"], logo: "corner" }),
    );
  });

  it("sets dark text on a light plain cover", () => {
    wrap(<Desk b={book({ mode: "plain", background: "#ffffff" })} />);
    const front = document.querySelector('[data-cover-part="front"]');
    expect(front).toHaveStyle({ color: "#1A1A1A" });
  });

  it("keeps a refused change for the next save", async () => {
    updateBook.mockImplementationOnce(() => Promise.reject(new Error("500")));
    wrap(<Desk b={book()} />);
    fireEvent.click(screen.getByRole("button", { name: /Capa · título/ }));
    const input = screen.getByRole("textbox", { name: "Título do livro" });
    fireEvent.change(input, { target: { value: "Novo título" } });
    await waitFor(() => expect(updateBook).toHaveBeenCalledTimes(1), {
      timeout: 1500,
    });
    fireEvent.blur(input);
    fireEvent.click(screen.getByRole("button", { name: /Capa · título/ }));
    fireEvent.click(screen.getByRole("button", { name: "Modelos" }));
    await waitFor(() => expect(updateBook).toHaveBeenCalledTimes(2), {
      timeout: 1500,
    });
    expect(updateBook).toHaveBeenLastCalledWith(
      "b1",
      expect.objectContaining({
        title: "Novo título",
        coverStyle: expect.anything(),
      }),
    );
  });
});
