import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import type { BookFull } from "@/features/books/api";
import { CoverControls } from "@/features/books/desk/cover-controls";
import { JacketEditor } from "@/features/books/desk/jacket-editor";
import type { CoverStyle } from "@/types/api.types";

const updateBook = vi.fn(() => Promise.resolve());
vi.mock("@/features/books/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/books/api")>()),
  updateBook: (...args: unknown[]) => updateBook(...(args as [])),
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
    wrap(<JacketEditor book={book()} onSaveState={() => {}} />);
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

  it("sets dark text on a light plain cover", () => {
    wrap(
      <JacketEditor
        book={book({ mode: "plain", background: "#ffffff" })}
        onSaveState={() => {}}
      />,
    );
    const front = document.querySelector('[data-cover-part="front"]');
    expect(front).toHaveStyle({ color: "#1A1A1A" });
  });
});
