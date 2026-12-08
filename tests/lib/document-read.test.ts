import { describe, expect, it } from "vitest";
import {
  contentWordCount,
  documentHeadings,
  documentParts,
  renderDocumentContent,
} from "@/features/documents/document-read";

const doc = (...content: unknown[]) => ({ type: "doc", content });
const text = (value: string, marks?: unknown[]) => ({
  type: "text",
  text: value,
  ...(marks ? { marks } : {}),
});

describe("renderDocumentContent", () => {
  it("renders headings and paragraphs", () => {
    const html = renderDocumentContent(
      doc(
        { type: "heading", attrs: { level: 2 }, content: [text("Título")] },
        { type: "paragraph", content: [text("Corpo")] },
      ),
    );

    expect(html).toContain("<h2");
    expect(html).toContain("Título");
    expect(html).toMatch(/<p[^>]*>Corpo<\/p>/);
  });

  it("drops javascript: links", () => {
    const html = renderDocumentContent(
      doc({
        type: "paragraph",
        content: [
          text("clique", [
            { type: "link", attrs: { href: "javascript:alert(1)" } },
          ]),
        ],
      }),
    );

    expect(html).toContain("clique");
    expect(html.toLowerCase()).not.toContain("javascript:");
  });

  it("escapes HTML typed as text", () => {
    const html = renderDocumentContent(
      doc({
        type: "paragraph",
        content: [text('<script>alert(1)</script><img src=x onerror="x">')],
      }),
    );

    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });

  it("ignores unknown nodes and returns empty for non-objects", () => {
    expect(renderDocumentContent(null)).toBe("");
    expect(renderDocumentContent("<b>x</b>")).toBe("");
    expect(
      renderDocumentContent(doc({ type: "iframe", attrs: { src: "x" } })),
    ).not.toContain("<iframe");
  });
});

describe("documentHeadings", () => {
  const h = (level: number, ...content: unknown[]) => ({
    type: "heading",
    attrs: { level },
    content,
  });

  it("slugs accents, joins marked text and dedupes ids", () => {
    const content = doc(
      h(2, text("Introdução")),
      h(3, text("Por "), text("quê", [{ type: "bold" }])),
      h(2, text("Introdução")),
      h(2),
    );

    expect(documentHeadings(content)).toEqual([
      { id: "introducao", level: 2, text: "Introdução" },
      { id: "por-que", level: 3, text: "Por quê" },
      { id: "introducao-2", level: 2, text: "Introdução" },
      { id: "secao-4", level: 2, text: "" },
    ]);
  });

  it("puts the ids on the rendered headings in order", () => {
    const html = renderDocumentContent(
      doc(
        h(1, text("Um")),
        { type: "paragraph", content: [text("corpo")] },
        {
          type: "heading",
          attrs: { level: 2, textAlign: "center" },
          content: [text("Dois")],
        },
      ),
    );

    expect(html).toMatch(/<h1 id="um"[\s>]/);
    expect(html).toMatch(/<h2 id="dois" style="text-align: center/);
  });
});

describe("contentWordCount", () => {
  it("counts words across blocks", () => {
    expect(
      contentWordCount(
        doc(
          { type: "paragraph", content: [text("um dois")] },
          { type: "paragraph", content: [text("três")] },
        ),
      ),
    ).toBe(3);
  });
});

describe("documentParts", () => {
  it("splits code blocks out and keeps heading ids in order across runs", () => {
    const parts = documentParts(
      doc(
        { type: "heading", attrs: { level: 2 }, content: [text("Antes")] },
        {
          type: "codeBlock",
          attrs: { language: "ts" },
          content: [text("const a = 1;\nconst b = 2;")],
        },
        { type: "heading", attrs: { level: 2 }, content: [text("Depois")] },
        { type: "codeBlock", content: [text("sem linguagem")] },
      ),
    );

    expect(parts.map((p) => p.kind)).toEqual(["html", "code", "html", "code"]);
    expect(parts[0]).toMatchObject({
      html: expect.stringContaining('id="antes"'),
    });
    expect(parts[1]).toEqual({
      kind: "code",
      code: "const a = 1;\nconst b = 2;",
      language: "ts",
    });
    expect(parts[2]).toMatchObject({
      html: expect.stringContaining('id="depois"'),
    });
    expect(parts[3]).toMatchObject({ language: null });
  });

  it("renders h4 to h6", () => {
    const [part] = documentParts(
      doc({ type: "heading", attrs: { level: 5 }, content: [text("Fundo")] }),
    );
    expect(part).toMatchObject({
      html: expect.stringContaining("<h5>Fundo</h5>"),
    });
  });
});
