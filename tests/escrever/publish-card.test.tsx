import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PublishCardSection } from "@/components/escrever/publish-card";
import type { DocumentCard } from "@/types/api.types";
import { renderWithIntl } from "../utils/render";

const doc = (over: Partial<DocumentCard> = {}): DocumentCard => ({
  id: "doc-1",
  title: "Título",
  abstract: null,
  coverImageUrl: null,
  slug: "titulo",
  typeName: "article",
  publishedAt: "2026-12-09T00:00:00.000Z",
  author: { username: "ana", displayName: null, avatarUrl: null },
  authorship: { publicIdentifier: "x" },
  likesCount: 0,
  category: null,
  tags: [],
  organization: null,
  ...over,
});

describe("publish card section", () => {
  it("saves the picked model", () => {
    const onChange = vi.fn();
    renderWithIntl(
      <PublishCardSection doc={doc()} settings={{}} onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Simples/ }));
    expect(onChange).toHaveBeenCalledWith({ model: "simple" });
  });

  it("hides image models and the look without a cover", () => {
    renderWithIntl(
      <PublishCardSection doc={doc()} settings={{}} onChange={() => {}} />,
    );
    expect(screen.queryByRole("button", { name: /Pôster/ })).toBeNull();
    expect(screen.getByText(/Sem capa/)).toBeInTheDocument();
  });

  const withCover = doc({
    coverImageUrl: "/c.jpg",
    style: {
      typography: "sans",
      paperStyle: null,
      paperTexture: null,
      coverSettings: { filter: "none", position: "10% 20%" },
    },
  });

  it("marks the model duotone when nothing picked a filter, and saves a new one", () => {
    const onChange = vi.fn();
    renderWithIntl(
      <PublishCardSection
        doc={withCover}
        settings={{ model: "cover" }}
        onChange={onChange}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Padrão do modelo/ }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Cores riso" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "cover",
        filter: "riso",
        position: "10% 20%",
      }),
    );
  });

  it("goes back to the cover look", () => {
    const onChange = vi.fn();
    renderWithIntl(
      <PublishCardSection
        doc={withCover}
        settings={{ model: "cover", filter: "riso" }}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao da capa" }));
    expect(onChange).toHaveBeenCalledWith({ model: "cover" });
  });
});
