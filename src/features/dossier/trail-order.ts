/** A trail's chapters as the editor shows them: one group per tab, in tab order, then the loose ones. */
export interface ChapterGroup<C> {
  /** null for chapters without a tab. */
  sectionId: string | null;
  chapters: C[];
}

interface Ordered {
  id: string;
  position: number;
  sectionId: string | null;
}

export function groupChapters<C extends Ordered>(
  sections: { id: string; position: number }[],
  chapters: C[],
): ChapterGroup<C>[] {
  const byPosition = [...chapters].sort((a, b) => a.position - b.position);
  const known = new Set(sections.map((s) => s.id));
  return [
    ...[...sections]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        sectionId: s.id,
        chapters: byPosition.filter((c) => c.sectionId === s.id),
      })),
    {
      sectionId: null,
      chapters: byPosition.filter(
        (c) => !c.sectionId || !known.has(c.sectionId),
      ),
    },
  ];
}

/**
 * The reading order: tabs in order, then loose chapters. The dossier jumps to
 * a tab's first sheet, so a tab's chapters must sit together.
 */
export const flattenOrder = <C extends { id: string }>(
  groups: ChapterGroup<C>[],
): string[] => groups.flatMap((g) => g.chapters.map((c) => c.id));

/** Moves a chapter to `index` inside the group of `sectionId` (null: loose). */
export function moveChapter<C extends { id: string }>(
  groups: ChapterGroup<C>[],
  chapterId: string,
  sectionId: string | null,
  index: number,
): ChapterGroup<C>[] {
  const chapter = groups
    .flatMap((g) => g.chapters)
    .find((c) => c.id === chapterId);
  if (!chapter) return groups;
  return groups.map((g) => {
    const rest = g.chapters.filter((c) => c.id !== chapterId);
    if (g.sectionId !== sectionId) return { ...g, chapters: rest };
    const at = Math.min(Math.max(index, 0), rest.length);
    return {
      ...g,
      chapters: [...rest.slice(0, at), chapter, ...rest.slice(at)],
    };
  });
}
