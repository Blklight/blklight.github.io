import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { NotebookTree } from "@/components/notebook/notebook-tree";
import { landing } from "@/features/notebook/queries";
import { moveNode } from "@/features/notebook/tree-model";
import type { NotebookPage } from "@/features/notebook/types";
import ptBr from "@/i18n/messages/pt-br.json";

const page = (
  id: string,
  title: string,
  parentId: string | null,
): NotebookPage => ({
  id,
  title,
  parentId,
  position: 0,
  updatedAt: "2026-12-14T00:00:00Z",
});
const PAGES = [
  page("tcc", "TCC", null),
  page("ref", "Referencial", "tcc"),
  page("met", "Metodologia", "tcc"),
  page("ideias", "Ideias", null),
];

const renderTree = (
  props: Partial<Parameters<typeof NotebookTree>[0]> = {},
) => {
  const handlers = {
    onSelect: vi.fn(),
    onMove: vi.fn(),
    onRename: vi.fn(),
    onAdd: vi.fn(),
    onArchive: vi.fn(),
  };
  render(
    <NextIntlClientProvider locale="pt-br" messages={ptBr}>
      <QueryClientProvider client={new QueryClient()}>
        <NotebookTree pages={PAGES} selected="ref" {...handlers} {...props} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
  return handlers;
};

describe("NotebookTree", () => {
  it("numbers pages by level and marks the open one", () => {
    renderTree();
    expect(screen.getByText("1.1.")).toBeInTheDocument();
    expect(screen.getByText("2.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Referencial" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByText("4 páginas")).toBeInTheDocument();
  });

  it("opens, adds inside and renames", () => {
    const h = renderTree();
    fireEvent.click(screen.getByRole("button", { name: "Metodologia" }));
    expect(h.onSelect).toHaveBeenCalledWith("met");
    fireEvent.click(
      screen.getByRole("button", { name: "Nova página dentro de TCC" }),
    );
    expect(h.onAdd).toHaveBeenCalledWith("tcc");
    fireEvent.doubleClick(screen.getByRole("button", { name: "Ideias" }));
    const input = screen.getByRole("textbox", { name: "Título da página" });
    fireEvent.change(input, { target: { value: "Caixa de ideias" } });
    fireEvent.blur(input);
    expect(h.onRename).toHaveBeenCalledWith("ideias", "Caixa de ideias");
  });

  it("moves pages from the row's menu, for touch screens", async () => {
    const choose = async (page: string, item: string) => {
      fireEvent.click(
        screen.getByRole("button", { name: `Opções de ${page}` }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: item }));
    };
    const h = renderTree();
    await choose("Metodologia", "Mover para cima");
    expect(h.onMove).toHaveBeenLastCalledWith("met", "ref", "before");
    await choose("Metodologia", "Colocar dentro de “Referencial”");
    expect(h.onMove).toHaveBeenLastCalledWith("met", "ref", "inside");
    await choose("Metodologia", "Tirar de “TCC”");
    expect(h.onMove).toHaveBeenLastCalledWith("met", "tcc", "after");
    await choose("TCC", "Mover para baixo");
    expect(h.onMove).toHaveBeenLastCalledWith("tcc", "ideias", "after");
  });

  it("asks before archiving", () => {
    const h = renderTree();
    fireEvent.click(screen.getByRole("button", { name: "Arquivar TCC" }));
    expect(h.onArchive).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Arquivar" }));
    expect(h.onArchive).toHaveBeenCalledWith("tcc");
  });
});

describe("landing", () => {
  it("reads the new parent and sibling index from the moved tree", () => {
    const moved = moveNode(PAGES, "ideias", "ref", "before");
    expect(landing(moved, "ideias")).toEqual({ parentId: "tcc", position: 0 });
    expect(landing(moveNode(PAGES, "met", "tcc", "before"), "met")).toEqual({
      parentId: null,
      position: 0,
    });
  });
});
