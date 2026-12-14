import type { NoteColor, NoteType } from "./base";

// =============================================================================
// WORKSPACE & NOTES TYPES
// =============================================================================

/**
 * Color labels for notes
 */
export interface ColorLabels {
  [color: string]: string;
}

/**
 * Workspace entity
 */
export interface Workspace {
  id: string;
  ownerId: string;
  type: "personal" | "team";
  name: string;
  isPersonal: boolean;
  colorLabels: ColorLabels | null;
  createdAt: string;
  updatedAt: string;
  stats?: WorkspaceStats;
}

/**
 * Workspace statistics
 */
export interface WorkspaceStats {
  notesCount: number;
  journalsCount: number;
}

/**
 * Note entity
 */
export interface Note {
  id: string;
  workspaceId: string;
  title: string | null;
  content: string;
  type: NoteType;
  language: string | null;
  color: NoteColor;
  createdAt: string;
  updatedAt: string;
}

/**
 * POST /api/v1/notes
 */
export interface CreateNoteRequest {
  title?: string | null;
  content: string;
  type?: NoteType;
  language?: string | null;
  color?: NoteColor;
}

/**
 * PATCH /api/v1/notes/:id
 */
export interface UpdateNoteRequest {
  title?: string | null;
  content?: string;
  type?: NoteType;
  language?: string | null;
  color?: NoteColor;
}

/**
 * Note query parameters
 */
export interface NoteQuery {
  cursor?: string;
  limit?: number;
  type?: NoteType;
  color?: NoteColor;
}

/**
 * PATCH /api/v1/workspace/me/color-labels
 */
export interface UpdateColorLabelsRequest {
  colorLabels: ColorLabels | null;
}

// =============================================================================
// HIGHLIGHTS & JOURNAL TYPES
// =============================================================================

/**
 * Highlight position in document
 */
export interface HighlightPosition {
  nodeIndex: number;
  offsetStart: number;
  offsetEnd: number;
}

/**
 * Highlight selection
 */
export interface HighlightSelection {
  text: string;
  color: string;
  position: HighlightPosition;
}

/**
 * Highlight entity
 */
export interface Highlight {
  id: string;
  userId: string;
  documentId: string;
  selection: HighlightSelection;
  annotation: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Highlight for document view
 */
export interface DocumentHighlight {
  id: string;
  selection: HighlightSelection;
  annotation: Record<string, unknown> | null;
  createdAt: string;
}

/**
 * Highlight palette
 */
export interface HighlightPalette {
  colors: string[];
}

/**
 * POST /api/v1/documents/:id/highlights
 */
export interface CreateHighlightRequest {
  documentId: string;
  selection: HighlightSelection;
  annotation?: Record<string, unknown> | null;
}

/**
 * PATCH /api/v1/highlights/:id
 */
export interface UpdateHighlightRequest {
  selection?: HighlightSelection;
  annotation?: Record<string, unknown> | null;
}

/**
 * PATCH /api/v1/highlights/palette
 */
export interface UpdatePaletteRequest {
  colors: string[];
}

/**
 * Highlight grouped by document (DOCUMENT_REF_SCHEMA)
 */
export interface HighlightGrouped {
  document: {
    id: string;
    title: string;
    slug: string;
    authorUsername: string;
  };
  highlights: Highlight[];
}

/**
 * Journal entity
 */
export interface Journal {
  id: string;
  workspaceId: string;
  title: string;
  description: string | null;
  color: NoteColor;
  createdAt: string;
  updatedAt: string;
}

/**
 * Journal with highlights
 */
export interface JournalWithHighlights extends Journal {
  highlights: JournalHighlight[];
}

/**
 * Highlight in a journal
 */
export interface JournalHighlight {
  id: string;
  highlightId: string;
  position: number;
  highlight: Highlight;
}

/**
 * POST /api/v1/journals
 */
export interface CreateJournalRequest {
  title: string;
  description?: string | null;
  color?: NoteColor;
}

/**
 * PATCH /api/v1/journals/:id
 */
export interface UpdateJournalRequest {
  title?: string;
  description?: string | null;
  color?: NoteColor;
}

/**
 * POST /api/v1/journals/:id/highlights
 */
export interface AddHighlightToJournalRequest {
  highlightId: string;
  position?: number;
}

/**
 * PATCH /api/v1/journals/:id/highlights/reorder
 */
export interface ReorderHighlightsRequest {
  highlights: { id: string; position: number }[];
}
