/** A trail's items as the editor shows them: one group per tab, in tab order, then the loose ones. */
export interface ItemGroup<C> {
  /** null for items without a tab. */
  sectionId: string | null;
  items: C[];
}

interface Ordered {
  id: string;
  position: number;
  sectionId: string | null;
}

export function groupItems<C extends Ordered>(
  sections: { id: string; position: number }[],
  items: C[],
): ItemGroup<C>[] {
  const byPosition = [...items].sort((a, b) => a.position - b.position);
  const known = new Set(sections.map((s) => s.id));
  return [
    ...[...sections]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        sectionId: s.id,
        items: byPosition.filter((c) => c.sectionId === s.id),
      })),
    {
      sectionId: null,
      items: byPosition.filter((c) => !c.sectionId || !known.has(c.sectionId)),
    },
  ];
}

/**
 * The reading order: tabs in order, then loose items. The dossier jumps to
 * a tab's first sheet, so a tab's items must sit together.
 */
export const flattenOrder = <C extends { id: string }>(
  groups: ItemGroup<C>[],
): string[] => groups.flatMap((g) => g.items.map((c) => c.id));

/** Moves an item to `index` inside the group of `sectionId` (null: loose). */
export function moveItem<C extends { id: string }>(
  groups: ItemGroup<C>[],
  itemId: string,
  sectionId: string | null,
  index: number,
): ItemGroup<C>[] {
  const item = groups.flatMap((g) => g.items).find((c) => c.id === itemId);
  if (!item) return groups;
  return groups.map((g) => {
    const rest = g.items.filter((c) => c.id !== itemId);
    if (g.sectionId !== sectionId) return { ...g, items: rest };
    const at = Math.min(Math.max(index, 0), rest.length);
    return {
      ...g,
      items: [...rest.slice(0, at), item, ...rest.slice(at)],
    };
  });
}
