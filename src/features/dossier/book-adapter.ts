import type { TrailBook } from "./api";
import type { TrailDossier } from "./trail-adapter";
import type { Heading } from "./types";

export interface TrailLabels {
  status: string;
  /** e.g. "Trilha · 7 documentos". */
  subtitle: (count: number) => string;
  typeLabel: (typeName: string) => string;
}

export interface TrailView extends TrailDossier {
  /** Sheets are keyed by document id; progress is saved per chapter. */
  chapterOf: ReadonlyMap<string, string>;
  readIds: ReadonlySet<string>;
  /** Index of the last document read, or -1. */
  lastIndex: number;
}

/** A trail from the API (a book with sections) as the dossier's cover, tabs and sheets. */
export function trailToView(book: TrailBook, labels: TrailLabels): TrailView {
  const headingsOf = new Map(
    (book.toc ?? []).map((item) => [
      item.chapterId,
      item.headings
        .filter((h) => h.level === 2 || h.level === 3)
        .map(
          (h): Heading => ({
            id: h.anchor,
            text: h.text,
            level: h.level as 2 | 3,
          }),
        ),
    ]),
  );
  const chapters = [...book.chapters].sort((a, b) => a.position - b.position);
  const sheets = chapters.map((c) => ({
    id: c.document.id,
    slug: c.document.slug,
    title: c.document.title,
    sectionId: c.sectionId ?? undefined,
    headings: headingsOf.get(c.id) ?? [],
    data: {
      article: {
        id: c.document.id,
        slug: c.document.slug,
        title: c.document.title,
        typeLabel: labels.typeLabel(c.document.typeName),
        headings: headingsOf.get(c.id) ?? [],
        author: c.document.author,
        publishedAt: c.document.publishedAt,
      },
      intro: c.introText ?? c.document.abstract ?? undefined,
      order: c.position,
    },
  }));
  const lastChapter = book.progress?.lastChapterId;

  return {
    cover: {
      code: book.code ?? "",
      title: book.title,
      statusLabel: labels.status,
      subtitle: labels.subtitle(sheets.length),
    },
    sections: [...book.sections]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ id: s.id, title: s.title, color: s.color ?? undefined })),
    sheets,
    chapterOf: new Map(chapters.map((c) => [c.document.id, c.id])),
    readIds: new Set(
      chapters.filter((c) => c.progress?.isRead).map((c) => c.document.id),
    ),
    lastIndex: chapters.findIndex((c) => c.id === lastChapter),
  };
}
