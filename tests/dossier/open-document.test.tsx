import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OpenDocument } from "@/components/dossier/open-document";
import type { DocumentFull } from "@/types/api.types";
import { renderWithIntl } from "../utils/render";

const document: DocumentFull = {
  id: "d1",
  title: "Papel do autor",
  abstract: "O resumo do documento.",
  content: {
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Uma seção" }],
      },
    ],
  },
  coverImageUrl: null,
  slug: "papel-do-autor",
  typeName: "article",
  publishedAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
  author: { username: "ana", displayName: "Ana", avatarUrl: null },
  style: {
    typography: "mono",
    paperStyle: { bg: "#1F3A34", text: "#F3EAD7" },
    paperTexture: null,
    coverSettings: null,
    documentHeader: null,
    documentFooter: null,
    documentSignature: null,
  },
  authorship: null,
  likes: { likesCount: 0, likedByMe: null },
  category: null,
  tags: [],
  organization: null,
};

describe("OpenDocument", () => {
  it("keeps the author's paper and font, and the index's anchors", () => {
    renderWithIntl(<OpenDocument document={document} />);
    expect(screen.getByRole("article")).toHaveStyle({
      backgroundColor: "#1F3A34",
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("font-mono");
    expect(screen.getByText("O resumo do documento.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute(
      "id",
      "uma-secao",
    );
  });
});
