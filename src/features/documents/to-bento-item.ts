import { type BentoItem, hash } from "@/components/bento/bento-layout";
import type { DocumentCard } from "@/types/api.types";

export type FeedCardType =
  | "text"
  | "paper"
  | "cover"
  | "media"
  | "headline"
  | "hud"
  | "vertical"
  | "jornal"
  | "pasta"
  | "linhas"
  | "simple";

// Model pools: a document's model comes from its id (see feedCardType).
const WITH_COVER: FeedCardType[] = [
  "cover",
  "media",
  "pasta",
  "linhas",
  "hud",
  "vertical",
];
const PLAIN: FeedCardType[] = ["text", "headline", "jornal", "linhas"];

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

/** True when the author changed the paper (color or texture) from the default. */
export function hasCustomPaper(style: DocumentCard["style"]): boolean {
  if (!style) return false;
  const bg = asRecord(style.paperStyle).bg;
  const texture = asRecord(style.paperTexture).type;
  return (
    (typeof bg === "string" && bg.length > 0) ||
    texture === "dots" ||
    texture === "grid"
  );
}

/** Models the author can pick: image models only when there is a cover. */
export function cardModelsFor(
  doc: Pick<DocumentCard, "coverImageUrl">,
): FeedCardType[] {
  const plain: FeedCardType[] = [...PLAIN, "paper", "simple"];
  return doc.coverImageUrl ? [...new Set([...WITH_COVER, ...plain])] : plain;
}

/** What the feed draws when the author has not picked a model: by hash of the id, the same everywhere it shows. */
export function defaultCardType(doc: DocumentCard): FeedCardType {
  // The author's own paper always wins: it is their identity, not ours.
  if (!doc.coverImageUrl && hasCustomPaper(doc.style)) return "paper";
  const pool = doc.coverImageUrl ? WITH_COVER : PLAIN;
  return pool[(hash(doc.id) >>> 16) % pool.length];
}

export function feedCardType(doc: DocumentCard): FeedCardType {
  const picked = doc.style?.cardSettings?.model;
  // "backdrop" was merged into the poster (cover) on 2026-12-10.
  const model = picked === "backdrop" ? "cover" : picked;
  return cardModelsFor(doc).find((id) => id === model) ?? defaultCardType(doc);
}

export const toBentoItem = (
  doc: DocumentCard,
): BentoItem<FeedCardType, DocumentCard> => ({
  id: doc.id,
  type: feedCardType(doc),
  data: doc,
});

/** Whole list, in feed order. Model by id only, so filtering never changes it. */
export const toBentoItems = (
  docs: DocumentCard[],
): BentoItem<FeedCardType, DocumentCard>[] => docs.map(toBentoItem);
