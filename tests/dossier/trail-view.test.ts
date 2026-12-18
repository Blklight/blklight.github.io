import { describe, expect, it } from "vitest";
import type { TrailFull } from "@/features/dossier/api";
import { trailToView } from "@/features/dossier/trail-view";

const person = { username: "ana", displayName: "Ana", avatarUrl: null };
const doc = (
  id: string,
  typeName = "article",
  headings: { level: number; text: string; anchor: string }[] = [],
) => ({
  id,
  headings,
  title: `T ${id}`,
  abstract: `A ${id}`,
  slug: `s-${id}`,
  typeName,
  publishedAt: "2026-11-01T00:00:00.000Z",
  author: person,
});

const trail: TrailFull = {
  id: "b",
  title: "Desenho",
  description: null,
  slug: "desenho",
  status: "published",
  code: "TRL-001",
  author: person,
  sections: [
    { id: "s2", title: "Prática", color: null, position: 2 },
    { id: "s1", title: "Base", color: "#112233", position: 1 },
  ],
  items: [
    {
      id: "c2",
      position: 2,
      introText: null,
      sectionId: null,
      document: doc("d2", "tutorial"),
    },
    {
      id: "c1",
      position: 1,
      introText: "Comece aqui",
      sectionId: "s1",
      document: doc("d1", "article", [
        { level: 1, text: "Título", anchor: "titulo" },
        { level: 2, text: "Parte", anchor: "parte" },
        { level: 4, text: "Fundo", anchor: "fundo" },
      ]),
      progress: { isRead: true, readAt: null },
    },
  ],
  progress: { lastItemId: "c2" },
};

const labels = {
  status: "Publicada",
  subtitle: (n: number) => `Trilha · ${n}`,
  typeLabel: (t: string) => t.toUpperCase(),
  stamp: (s: string) => `selo ${s}`,
};

describe("trailToView", () => {
  const view = trailToView(trail, labels);

  it("orders sheets and tabs by position and keys sheets by document", () => {
    expect(view.sheets.map((s) => s.id)).toEqual(["d1", "d2"]);
    expect(view.sections.map((s) => s.title)).toEqual(["Base", "Prática"]);
    expect(view.sections[1]?.color).toBeUndefined();
    expect(view.itemOf.get("d2")).toBe("c2");
  });

  it("keeps h2/h3 from each document, the trail's intro or the abstract, and the document's author", () => {
    const [first, second] = view.sheets;
    expect(first?.headings).toEqual([{ id: "parte", text: "Parte", level: 2 }]);
    expect(first?.data.intro).toBe("Comece aqui");
    expect(second?.data.intro).toBe("A d2");
    expect(second?.data.article.typeLabel).toBe("TUTORIAL");
    expect(second?.data.article.author).toEqual(person);
    expect(second?.sectionId).toBeUndefined();
  });

  it("reads progress per item back as documents", () => {
    expect([...view.readIds]).toEqual(["d1"]);
    expect(view.lastIndex).toBe(1);
    expect(view.cover).toMatchObject({
      code: "TRL-001",
      subtitle: "Trilha · 2",
    });
  });

  it("prints the trail's author on the cover", () => {
    expect(view.cover.author).toBe("Ana");
  });

  it("leaves drafts out and carries the author's stickers", () => {
    const [first, second] = trail.items;
    const own = trailToView(
      {
        ...trail,
        items: [
          { ...first, stamp: "deliver" },
          { ...second, document: { ...second.document, status: "draft" } },
        ],
      },
      labels,
    );
    expect(own.sheets.map((s) => s.id)).toEqual([first.document.id]);
    expect(own.stamps.get(first.document.id)).toEqual({
      label: "selo deliver",
      tone: "warn",
    });
  });
});
