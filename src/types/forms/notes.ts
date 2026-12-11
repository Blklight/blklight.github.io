import { z } from "zod";
import { NOTE_COLORS } from "./shared";

// ============================================================================
// Notes Schemas
// ============================================================================

/**
 * @form Create Note
 * @route POST /api/v1/notes
 * @fields title, content, type, language, color
 */
export const createNoteSchema = z
  .object({
    title: z.string().max(200, "too_long").nullable().optional(),
    content: z.string().min(1, "required").max(10000, "too_long"),
    type: z.enum(["text", "code", "list"]).default("text"),
    language: z.string().max(50).nullable().optional(),
    color: z.enum(NOTE_COLORS).default("yellow"),
  })
  .refine(
    (data) => {
      if (data.type === "code" && !data.language) {
        return false;
      }
      return true;
    },
    {
      message: "required",
      path: ["language"],
    },
  );

export type CreateNoteFormData = z.infer<typeof createNoteSchema>;

/**
 * @form Update Note
 * @route PATCH /api/v1/notes/:id
 * @fields title, content, type, language, color
 */
export const updateNoteSchema = z.object({
  title: z.string().max(200, "too_long").nullable().optional(),
  content: z.string().min(1, "required").max(10000, "too_long").optional(),
  type: z.enum(["text", "code", "list"]).optional(),
  language: z.string().max(50).nullable().optional(),
  color: z.enum(NOTE_COLORS).optional(),
});

export type UpdateNoteFormData = z.infer<typeof updateNoteSchema>;

// ============================================================================
// Workspace Schemas
// ============================================================================

/**
 * @form Update Color Labels
 * @route PATCH /api/v1/workspace/me/color-labels
 * @fields colorLabels
 */
export const updateColorLabelsSchema = z
  .object({
    colorLabels: z
      .record(z.enum(NOTE_COLORS), z.string().min(1).max(50))
      .nullable(),
  })
  .refine(
    (data) => {
      if (data.colorLabels === null) return true;
      return Object.keys(data.colorLabels).length <= 20;
    },
    { message: "too_many_items", path: ["colorLabels"] },
  );

export type UpdateColorLabelsFormData = z.infer<typeof updateColorLabelsSchema>;

// ============================================================================
// Highlights Schemas
// ============================================================================

/**
 * @form Create Highlight
 * @route POST /api/v1/documents/:id/highlights
 * @fields documentId, selection, annotation
 */
export const createHighlightSchema = z.object({
  documentId: z.string().min(1, "required"),
  selection: z.object({
    text: z.string().min(1, "required").max(2000, "too_long"),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "invalid_hex_color"),
    position: z.object({
      nodeIndex: z.number().int().min(0),
      offsetStart: z.number().int().min(0),
      offsetEnd: z.number().int().min(1),
    }),
  }),
  annotation: z.record(z.string(), z.unknown()).nullable().optional(),
});

export type CreateHighlightFormData = z.infer<typeof createHighlightSchema>;

/**
 * @form Update Highlight
 * @route PATCH /api/v1/highlights/:id
 * @fields selection, annotation
 */
export const updateHighlightSchema = z.object({
  selection: z
    .object({
      text: z.string().min(1, "required").max(2000, "too_long"),
      color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "invalid_hex_color"),
      position: z.object({
        nodeIndex: z.number().int().min(0),
        offsetStart: z.number().int().min(0),
        offsetEnd: z.number().int().min(1),
      }),
    })
    .optional(),
  annotation: z.record(z.string(), z.unknown()).nullable().optional(),
});

export type UpdateHighlightFormData = z.infer<typeof updateHighlightSchema>;

/**
 * @form Update Highlight Palette
 * @route PATCH /api/v1/highlights/palette
 * @fields colors
 */
export const updatePaletteSchema = z.object({
  colors: z
    .array(z.string().regex(/^#[0-9A-Fa-f]{6}$/, "invalid_hex_color"))
    .length(5, "invalid_palette_length"),
});

export type UpdatePaletteFormData = z.infer<typeof updatePaletteSchema>;

// ============================================================================
// Journal Schemas
// ============================================================================

/**
 * @form Create Journal
 * @route POST /api/v1/journals
 * @fields title, description, color
 */
export const createJournalSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long"),
  description: z.string().max(500, "too_long").nullable().optional(),
  color: z.enum(NOTE_COLORS).default("indigo"),
});

export type CreateJournalFormData = z.infer<typeof createJournalSchema>;

/**
 * @form Update Journal
 * @route PATCH /api/v1/journals/:id
 * @fields title, description, color
 */
export const updateJournalSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long").optional(),
  description: z.string().max(500, "too_long").nullable().optional(),
  color: z.enum(NOTE_COLORS).optional(),
});

export type UpdateJournalFormData = z.infer<typeof updateJournalSchema>;

/**
 * @form Add Highlight to Journal
 * @route POST /api/v1/journals/:id/highlights
 * @fields highlightId, position
 */
export const addHighlightToJournalSchema = z.object({
  highlightId: z.string().min(1, "required"),
  position: z.number().int().positive().optional(),
});

export type AddHighlightToJournalFormData = z.infer<
  typeof addHighlightToJournalSchema
>;

/**
 * @form Reorder Journal Highlights
 * @route PATCH /api/v1/journals/:id/highlights/reorder
 * @fields highlights
 */
export const reorderJournalHighlightsSchema = z.object({
  highlights: z
    .array(
      z.object({
        id: z.string().min(1, "required"),
        position: z.number().int().min(0),
      }),
    )
    .min(1, "too_few_items"),
});

export type ReorderJournalHighlightsFormData = z.infer<
  typeof reorderJournalHighlightsSchema
>;
