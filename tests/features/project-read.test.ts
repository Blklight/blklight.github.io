import { describe, expect, it } from "vitest";
import {
  plateBand,
  projectSections,
  projectSheet,
  safeSrc,
} from "@/features/project/project-read";

const p = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});

describe("projectSections", () => {
  it("cuts the document at each band, keeping the opening apart", () => {
    const { opening, sections } = projectSections({
      type: "doc",
      content: [
        p("Antes"),
        { type: "plate", attrs: { title: "Um", tone: "magenta" } },
        p("Texto"),
        {
          type: "plateStats",
          attrs: { items: [{ value: "3", label: "Telas" }] },
        },
        { type: "plate", attrs: { title: "Dois" } },
      ],
    });
    expect(opening).toHaveLength(1);
    expect(opening[0].kind).toBe("parts");
    expect(sections.map((s) => s.band.title)).toEqual(["Um", "Dois"]);
    expect(sections[0].blocks.map((b) => b.kind)).toEqual(["parts", "stats"]);
    expect(sections[1].blocks).toEqual([]);
  });

  it("reads two columns as their own blocks", () => {
    const { sections } = projectSections({
      type: "doc",
      content: [
        { type: "plate", attrs: { title: "Arquitetura" } },
        {
          type: "plateColumns",
          content: [
            { type: "plateColumn", content: [p("Esquerda")] },
            {
              type: "plateColumn",
              content: [
                {
                  type: "codeBlock",
                  attrs: { language: "ts" },
                  content: [{ type: "text", text: "const a = 1;" }],
                },
              ],
            },
          ],
        },
      ],
    });
    const block = sections[0].blocks[0];
    expect(block.kind).toBe("columns");
    if (block.kind !== "columns") return;
    expect(block.columns[0][0].kind).toBe("parts");
    const right = block.columns[1][0];
    expect(right.kind === "parts" && right.parts[0].kind).toBe("code");
  });

  it("drops what the reader must not load or show", () => {
    const { sections } = projectSections({
      type: "doc",
      content: [
        {
          type: "plate",
          attrs: { tone: "neon", imageUrl: "javascript:alert(1)", size: "x" },
        },
        {
          type: "plateGallery",
          attrs: {
            layout: "grid",
            ratio: "1/0; color: red",
            images: [
              { src: "data:image/png;base64,AAA", alt: "a" },
              { src: "https://x.dev/a.webp", alt: "b" },
            ],
          },
        },
      ],
    });
    expect(sections[0].band).toMatchObject({
      tone: "tinta",
      imageUrl: null,
      size: "low",
      texture: true,
    });
    expect(sections[0].blocks[0]).toEqual({
      kind: "gallery",
      images: [{ src: "https://x.dev/a.webp", alt: "b" }],
      layout: "wide",
      ratio: "16 / 10",
      frame: "none",
    });
  });
});

describe("plateBand", () => {
  it("keeps the texture off only when the author turned it off", () => {
    expect(plateBand({ texture: false }).texture).toBe(false);
    expect(plateBand({}).texture).toBe(true);
  });
});

describe("safeSrc", () => {
  it("takes http(s) and the site's own paths only", () => {
    expect(safeSrc("https://x.dev/a.png")).toBe("https://x.dev/a.png");
    expect(safeSrc("/lab/a.webp")).toBe("/lab/a.webp");
    expect(safeSrc("//evil.dev/a.png")).toBeNull();
    expect(safeSrc("javascript:alert(1)")).toBeNull();
  });
});

describe("projectSheet", () => {
  it("keeps the known fields and leaves the empty ones out", () => {
    expect(
      projectSheet({
        role: " Design ",
        year: "",
        tools: ["Figma", ""],
        status: "archived",
        links: [
          { label: "Site", url: "https://x.dev" },
          { label: "Local", url: "/x" },
        ],
        owner: "x",
      }),
    ).toEqual({
      role: "Design",
      tools: ["Figma"],
      links: [{ label: "Site", url: "https://x.dev" }],
    });
    expect(projectSheet(null)).toEqual({});
  });
});
