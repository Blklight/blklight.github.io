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

  it("copies the cover look when the card gets its own", () => {
    const onChange = vi.fn();
    renderWithIntl(
      <PublishCardSection
        doc={doc({
          coverImageUrl: "/c.jpg",
          style: {
            typography: "sans",
            paperStyle: null,
            paperTexture: null,
            coverSettings: { filter: "riso", position: "10% 20%" },
          },
        })}
        settings={{ model: "hud" }}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Própria" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "hud",
        filter: "riso",
        position: "10% 20%",
      }),
    );
  });
});
