import type { DocumentFull } from "@/types/api.types";

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

export type ArticleType = "lesson" | "exercise" | "reference" | "note";

export interface Article {
  id: string;
  slug: string;
  title: string;
  /** Mock trails; real documents carry `typeLabel` instead. */
  type?: ArticleType;
  /** Shown in the letterhead; wins over `type`. */
  typeLabel?: string;
  /** Minutes, when known. */
  readingTime?: number;
  headings: Heading[];
  tags?: string[];
  /** The document's own author (signature, letterhead); the trail's author when absent. */
  author?: { username: string; displayName: string | null };
  publishedAt?: string | null;
  /** Loaded on demand; never present in the list payload. */
  body?: string;
}

export interface TrailSection {
  id: string;
  title: string;
  color?: string;
}

export interface TrailItem {
  articleId: string;
  order: number;
  sectionId?: string;
  /** The trail's own note about the article, shown on its sheet. */
  intro?: string;
}

export type TrailStatus = "draft" | "active" | "completed" | "locked";

export interface Trail {
  id: string;
  slug: string;
  code: string;
  title: string;
  status: TrailStatus;
  sections: TrailSection[];
  items: TrailItem[];
}

/** The stickers an author can put on a trail's sheet. */
export type TrailStamp = "required" | "deliver" | "reviewed" | "optional";

export interface Stamp {
  label: string;
  tone: "ok" | "warn" | "danger" | "neutral" | "read";
}

/* The Dossier itself knows only these shapes; a trail is one adapter onto them. */

export interface DossierSection {
  id: string;
  title: string;
  color?: string;
}

export interface DossierSheetData<T = unknown> {
  id: string;
  slug: string;
  title: string;
  sectionId?: string;
  headings: Heading[];
  data: T;
}

export interface DossierCoverData {
  code: string;
  title: string;
  statusLabel: string;
  subtitle?: string;
  author?: string;
}

/** An open document as published, design included; or plain HTML (lab mocks). */
export type DossierBody = DocumentFull | string;
