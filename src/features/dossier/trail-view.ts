import type { TrailFull } from "./api";
import { isPublished, STAMP_TONE } from "./desk/types";
import type { TrailDossier } from "./trail-adapter";
import type { Heading, Stamp, TrailStamp } from "./types";

export interface TrailLabels {
  status: string;
  /** e.g. "Trilha · 7 documentos". */
  subtitle: (count: number) => string;
  typeLabel: (typeName: string) => string;
  stamp: (stamp: TrailStamp) => string;
}

export interface TrailView extends TrailDossier {
  /** Sheets are keyed by document id; progress is saved per item. */
  itemOf: ReadonlyMap<string, string>;
  /** The author's stickers, by document id. */
  stamps: ReadonlyMap<string, Stamp>;
  readIds: ReadonlySet<string>;
  /** Index of the last document read, or -1. */
  lastIndex: number;
}

/** A trail from the API as the dossier's cover, tabs and sheets. The author's own copy also lists drafts: readers never see those. */
export function trailToView(trail: TrailFull, labels: TrailLabels): TrailView {
  const items = trail.items
    .filter(isPublished)
    .sort((a, b) => a.position - b.position);
  const headingsOf = (item: (typeof items)[number]): Heading[] =>
    item.document.headings
      .filter((h) => h.level === 2 || h.level === 3)
      .map((h) => ({ id: h.anchor, text: h.text, level: h.level as 2 | 3 }));
  const sheets = items.map((item) => ({
    id: item.document.id,
    slug: item.document.slug,
    title: item.document.title,
    sectionId: item.sectionId ?? undefined,
    headings: headingsOf(item),
    data: {
      article: {
        id: item.document.id,
        slug: item.document.slug,
        title: item.document.title,
        typeLabel: labels.typeLabel(item.document.typeName),
        headings: headingsOf(item),
        author: item.document.author,
        publishedAt: item.document.publishedAt,
      },
      intro: item.introText ?? item.document.abstract ?? undefined,
      order: item.position,
    },
  }));
  const last = trail.progress?.lastItemId;

  return {
    cover: {
      code: trail.code ?? "",
      title: trail.title,
      statusLabel: labels.status,
      subtitle: labels.subtitle(sheets.length),
      author: trail.author.displayName || trail.author.username,
    },
    sections: [...trail.sections]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ id: s.id, title: s.title, color: s.color ?? undefined })),
    sheets,
    itemOf: new Map(items.map((item) => [item.document.id, item.id])),
    stamps: new Map(
      items.flatMap((item) =>
        item.stamp
          ? [
              [
                item.document.id,
                {
                  label: labels.stamp(item.stamp),
                  tone: STAMP_TONE[item.stamp],
                },
              ] as const,
            ]
          : [],
      ),
    ),
    readIds: new Set(
      items
        .filter((item) => item.progress?.isRead)
        .map((item) => item.document.id),
    ),
    lastIndex: items.findIndex((item) => item.id === last),
  };
}
