import { useState } from "react";
import type { TrailFull } from "@/features/dossier/api";
import * as edits from "@/features/dossier/desk/desk-edits";
import type { DeskActions } from "@/features/dossier/desk/types";

let seq = 0;

/** `DeskActions` over a trail kept in memory. */
export function useLocalDesk(
  initial: TrailFull,
  categories: { id: string; name: string }[],
  author: TrailFull["author"],
  announce: (text: string) => void,
) {
  const [trail, setTrail] = useState(initial);

  const addDocuments = (sectionId: string | null, documents: { id: string; title: string; typeName: string; status: string }[]) =>
    setTrail((t) => ({
      ...t,
      items: [
        ...t.items,
        ...documents.map((d, i) => ({
          id: `new-${++seq}`,
          position: t.items.length + i + 1,
          introText: null,
          sectionId,
          document: { ...d, abstract: null, slug: d.id, publishedAt: null, author, headings: [] },
        })),
      ],
    }));

  const actions: DeskActions = {
    saveFields: ({ categoryId, ...fields }) =>
      setTrail((t) => {
        const c = categories.find((x) => x.id === categoryId);
        return { ...t, ...fields, ...(c && { category: { ...c, slug: c.id } }) };
      }),
    addSection: (fields) =>
      setTrail((t) => ({
        ...t,
        sections: [...t.sections, { ...fields, id: `sec-${++seq}`, position: Math.max(0, ...t.sections.map((s) => s.position)) + 1 }],
      })),
    updateSection: (id, fields) => setTrail(edits.updateSection(id, fields)),
    moveSection: (id, by) => setTrail(edits.moveSection(id, by)),
    removeSection: (id) => setTrail(edits.removeSection(id)),
    place: (itemId, sectionId, index) => setTrail(edits.placeItem(itemId, sectionId, index)),
    addDraft: (sectionId, { title, type }) =>
      addDocuments(sectionId, [{ id: `draft-${++seq}`, title, typeName: type, status: "draft" }]),
    addExisting: addDocuments,
    updateItem: (id, fields) => setTrail(edits.updateItem(id, fields)),
    removeItem: (id) => setTrail(edits.removeItem(id)),
    publish: () => setTrail((t) => ({ ...t, status: "published" })),
    unpublish: () => setTrail((t) => ({ ...t, status: "draft" })),
    remove: () => announce("No lab, apagar não faz nada."),
  };
  return { trail, actions };
}
