import { useState } from "react";
import type { TrailFull } from "@/features/dossier/api";
import type { DeskActions } from "@/features/dossier/desk/types";
import { flattenOrder, groupItems, moveItem } from "@/features/dossier/trail-order";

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
    updateSection: (id, fields) =>
      setTrail((t) => ({ ...t, sections: t.sections.map((s) => (s.id === id ? { ...s, ...fields } : s)) })),
    moveSection: (id, by) =>
      setTrail((t) => {
        const sorted = [...t.sections].sort((a, b) => a.position - b.position);
        const at = sorted.findIndex((s) => s.id === id);
        const other = sorted[at + by];
        if (!other) return t;
        [sorted[at], sorted[at + by]] = [other, sorted[at]];
        return { ...t, sections: sorted.map((s, i) => ({ ...s, position: i + 1 })) };
      }),
    removeSection: (id) =>
      setTrail((t) => ({
        ...t,
        sections: t.sections.filter((s) => s.id !== id),
        items: t.items.map((i) => (i.sectionId === id ? { ...i, sectionId: null } : i)),
      })),
    place: (itemId, sectionId, index) =>
      setTrail((t) => {
        const groups = moveItem(groupItems(t.sections, t.items), itemId, sectionId, index);
        const order = flattenOrder(groups);
        return {
          ...t,
          items: t.items.map((i) => ({
            ...i,
            position: order.indexOf(i.id) + 1,
            sectionId: i.id === itemId ? sectionId : i.sectionId,
          })),
        };
      }),
    addDraft: (sectionId, { title, type }) =>
      addDocuments(sectionId, [{ id: `draft-${++seq}`, title, typeName: type, status: "draft" }]),
    addExisting: addDocuments,
    updateItem: (id, fields) =>
      setTrail((t) => ({ ...t, items: t.items.map((i) => (i.id === id ? { ...i, ...fields } : i)) })),
    removeItem: (id) => setTrail((t) => ({ ...t, items: t.items.filter((i) => i.id !== id) })),
    publish: () => setTrail((t) => ({ ...t, status: "published" })),
    unpublish: () => setTrail((t) => ({ ...t, status: "draft" })),
    remove: () => announce("No lab, apagar não faz nada."),
  };
  return { trail, actions };
}
