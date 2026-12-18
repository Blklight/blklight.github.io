import type { TrailFull } from "../api";
import { flattenOrder, groupItems, moveItem } from "../trail-order";
import type { DeskItem, DeskSection } from "./types";

/** What each edit does to the trail on screen, before (or without) the server. */
type Edit = (trail: TrailFull) => TrailFull;

export const updateSection =
  (id: string, fields: Partial<DeskSection>): Edit =>
  (t) => ({
    ...t,
    sections: t.sections.map((s) => (s.id === id ? { ...s, ...fields } : s)),
  });

export const moveSection =
  (id: string, by: -1 | 1): Edit =>
  (t) => {
    const sorted = [...t.sections].sort((a, b) => a.position - b.position);
    const at = sorted.findIndex((s) => s.id === id);
    const other = sorted[at + by];
    if (at < 0 || !other) return t;
    [sorted[at], sorted[at + by]] = [other, sorted[at]];
    return {
      ...t,
      sections: sorted.map((s, i) => ({ ...s, position: i + 1 })),
    };
  };

export const removeSection =
  (id: string): Edit =>
  (t) => ({
    ...t,
    sections: t.sections.filter((s) => s.id !== id),
    items: t.items.map((i) =>
      i.sectionId === id ? { ...i, sectionId: null } : i,
    ),
  });

export const placeItem =
  (itemId: string, sectionId: string | null, index: number): Edit =>
  (t) => {
    const order = flattenOrder(
      moveItem(groupItems(t.sections, t.items), itemId, sectionId, index),
    );
    return {
      ...t,
      items: t.items.map((i) => ({
        ...i,
        position: order.indexOf(i.id) + 1,
        sectionId: i.id === itemId ? sectionId : i.sectionId,
      })),
    };
  };

export const updateItem =
  (id: string, fields: Partial<DeskItem>): Edit =>
  (t) => ({
    ...t,
    items: t.items.map((i) => (i.id === id ? { ...i, ...fields } : i)),
  });

export const removeItem =
  (id: string): Edit =>
  (t) => ({ ...t, items: t.items.filter((i) => i.id !== id) });
