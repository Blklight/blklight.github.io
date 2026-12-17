import type { TrailFields, TrailFull } from "../api";
import type { Stamp, TrailStamp } from "../types";

export type DeskItem = TrailFull["items"][number];
export type DeskSection = TrailFull["sections"][number];

/** One of the author's documents, offered to the trail. */
export interface DeskDocument {
  id: string;
  title: string;
  typeName: string;
  status: string;
}

export const DRAFT_TYPES = ["article", "tutorial", "project", "note"] as const;

export interface NewDraft {
  title: string;
  type: (typeof DRAFT_TYPES)[number];
}

/** Everything the desk does to a trail. */
export interface DeskActions {
  saveFields: (fields: TrailFields) => void;
  addSection: (fields: { title: string; color: string }) => void;
  updateSection: (
    id: string,
    fields: { title?: string; color?: string },
  ) => void;
  moveSection: (id: string, by: -1 | 1) => void;
  removeSection: (id: string) => void;
  /** Puts a sheet at `index` of a tab (null: no tab). */
  place: (itemId: string, sectionId: string | null, index: number) => void;
  /** A new draft document, as a sheet at the end of the tab. */
  addDraft: (sectionId: string | null, draft: NewDraft) => void;
  addExisting: (sectionId: string | null, documents: DeskDocument[]) => void;
  updateItem: (
    itemId: string,
    fields: { introText?: string | null; stamp?: TrailStamp | null },
  ) => void;
  removeItem: (itemId: string) => void;
  publish: () => void;
  unpublish: () => void;
  remove: () => void;
}

export const STAMP_TONE: Record<TrailStamp, Stamp["tone"]> = {
  required: "danger",
  deliver: "warn",
  reviewed: "ok",
  optional: "neutral",
};

export const TRAIL_STAMPS = Object.keys(STAMP_TONE) as TrailStamp[];

/** Tab colors: the API takes #rrggbb or oklch(L C H). */
export const TAB_COLORS = [
  "oklch(0.72 0.15 250)",
  "oklch(0.75 0.16 60)",
  "oklch(0.7 0.14 150)",
  "oklch(0.68 0.17 330)",
  "oklch(0.7 0.16 25)",
  "oklch(0.74 0.12 200)",
  "oklch(0.66 0.15 290)",
  "oklch(0.8 0.15 115)",
];

/** Without a status the document came from a reader's route: published. */
export const isPublished = (item: DeskItem) =>
  (item.document.status ?? "published") === "published";

export const pad = (n: number) => String(n).padStart(2, "0");
