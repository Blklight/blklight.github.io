// =============================================================================
// BOOK TYPES
// =============================================================================

/**
 * Table of contents item
 */
export interface TocItem {
  chapterId: string;
  title: string;
  headings: Heading[];
}

/**
 * Heading in TOC
 */
export interface Heading {
  level: number;
  text: string;
  anchor: string;
}

/** How a book's cover is drawn; every field optional (the cover falls back to its defaults). */
/** The book's typeface, in the reader and the editor. */
export type BookFace = "serif" | "sans" | "mono";

/** How a book's cover is drawn: a model, a plain colour, or an image. Colours are #rrggbb. */
export interface CoverStyle {
  mode: "model" | "plain" | "image";
  model?: "typographic" | "frame" | "band" | "pattern";
  face?: BookFace;
  background?: string;
  accent?: string;
  uppercase?: boolean;
  ornament?: "fleuron" | "diamond" | "star" | "none";
  bandDirection?: "horizontal" | "diagonal";
  /** Band position, 10..90 (% of the height). */
  bandAt?: number;
  pattern?: "circles" | "grid" | "stripes";
  seed?: number;
  /** Image runs across the open jacket, not only the front. */
  wrap?: boolean;
  layout?: "top" | "center" | "bottom";
  align?: "left" | "center";
  shade?: "none" | "soft" | "strong";
  filter?: "none" | "grayscale" | "sepia";
  focus?:
    | "top-left"
    | "top"
    | "top-right"
    | "left"
    | "center"
    | "right"
    | "bottom-left"
    | "bottom"
    | "bottom-right";
  /** The Blklight mark on the front: none, centred at the foot, or in the bottom-right corner. */
  logo?: "none" | "center" | "corner";
  /** Textures laid over the whole jacket: fine grain, and a veil of grain and shade. */
  textures?: ("grain" | "veil")[];
}

/** A section of a book: front matter, the contents page, a chapter, back matter. */
export type SectionKind =
  | "dedication"
  | "epigraph"
  | "preface"
  | "toc"
  | "chapter"
  | "afterword"
  | "acknowledgements"
  | "about";

/**
 * POST /api/v1/books
 */
export interface CreateBookRequest {
  title: string;
  description?: string | null;
  coverImageUrl?: string | null;
  coverStyle?: CoverStyle | null;
  face?: BookFace;
  slug?: string;
  categoryId?: string | null;
  tags?: string[];
}

/**
 * PATCH /api/v1/books/:id
 */
export interface UpdateBookRequest {
  title?: string;
  description?: string | null;
  coverImageUrl?: string | null;
  coverStyle?: CoverStyle | null;
  face?: BookFace;
  slug?: string;
  categoryId?: string | null;
  tags?: string[];
}

/**
 * POST /api/v1/books/:id/chapters
 */
export interface AddChapterRequest {
  kind?: SectionKind;
  title?: string | null;
  /** Chapters only: read a published document in place of own text. */
  documentId?: string;
  position?: number;
  introText?: string | null;
  outroText?: string | null;
}

/**
 * PATCH /api/v1/books/:id/chapters/:chapterId
 */
export interface UpdateChapterRequest {
  title?: string | null;
  /** The section's text, as TipTap JSON. */
  content?: Record<string, unknown> | null;
  introText?: string | null;
  outroText?: string | null;
  position?: number;
}

/**
 * PATCH /api/v1/books/:id/chapters/reorder
 */
export interface ReorderChaptersRequest {
  chapters: { id: string; position: number }[];
}

/**
 * PATCH /api/v1/books/:id/toc
 */
export interface UpdateTocRequest {
  toc: TocItem[];
}

/**
 * Book feed query
 */
export interface BookFeedQuery {
  cursor?: string;
  limit?: number;
  category?: string;
  tag?: string;
  q?: string;
  sort?: "recent" | "popular";
}
