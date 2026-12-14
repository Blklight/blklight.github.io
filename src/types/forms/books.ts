import { z } from "zod";

// ============================================================================
// Book Schemas
// ============================================================================

/**
 * @form Create Book
 * @route POST /api/v1/books
 * @fields title, description, coverImageUrl, slug, categoryId, tags
 */
export const createBookSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long"),
  description: z.string().max(500, "too_long").nullable().optional(),
  coverImageUrl: z.string().url("invalid_url").nullable().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "invalid_format")
    .max(100, "too_long")
    .optional(),
  categoryId: z.string().nullable().optional(),
  tags: z.array(z.string().min(1).max(30)).max(5, "too_many_items").optional(),
});

export type CreateBookFormData = z.infer<typeof createBookSchema>;

/**
 * @form Update Book
 * @route PATCH /api/v1/books/:id
 * @fields title, description, coverImageUrl, slug, categoryId, tags
 */
export const updateBookSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long").optional(),
  description: z.string().max(500, "too_long").nullable().optional(),
  coverImageUrl: z.string().url("invalid_url").nullable().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "invalid_format")
    .max(100, "too_long")
    .optional(),
  categoryId: z.string().nullable().optional(),
  tags: z.array(z.string().min(1).max(30)).max(5, "too_many_items").optional(),
});

export type UpdateBookFormData = z.infer<typeof updateBookSchema>;

/**
 * @form Add Chapter
 * @route POST /api/v1/books/:id/chapters
 * @fields documentId, position, introText, outroText
 */
export const addChapterSchema = z.object({
  documentId: z.string().min(1, "required"),
  position: z.number().int().min(1).optional(),
  introText: z.string().max(1000, "too_long").nullable().optional(),
  outroText: z.string().max(1000, "too_long").nullable().optional(),
});

export type AddChapterFormData = z.infer<typeof addChapterSchema>;

/**
 * @form Update Chapter
 * @route PATCH /api/v1/books/:id/chapters/:chapterId
 * @fields position, introText, outroText
 */
export const updateChapterSchema = z.object({
  position: z.number().int().min(1).optional(),
  introText: z.string().max(1000, "too_long").nullable().optional(),
  outroText: z.string().max(1000, "too_long").nullable().optional(),
});

export type UpdateChapterFormData = z.infer<typeof updateChapterSchema>;

/**
 * @form Reorder Chapters
 * @route PATCH /api/v1/books/:id/chapters/reorder
 * @fields chapters
 */
export const reorderChaptersSchema = z.object({
  chapters: z
    .array(
      z.object({
        id: z.string().min(1, "required"),
        position: z.number().int().min(1, "too_small"),
      }),
    )
    .min(1, "too_few_items"),
});

export type ReorderChaptersFormData = z.infer<typeof reorderChaptersSchema>;

/**
 * @form Update TOC
 * @route PATCH /api/v1/books/:id/toc
 * @fields toc
 */
export const updateTocSchema = z.object({
  toc: z.array(
    z.object({
      chapterId: z.string().min(1, "required"),
      title: z.string().min(1, "required"),
      headings: z.array(
        z.object({
          level: z.number().int().min(1).max(6),
          text: z.string(),
          anchor: z.string(),
        }),
      ),
    }),
  ),
});

export type UpdateTocFormData = z.infer<typeof updateTocSchema>;

// ============================================================================
// Tutorial Exercise Schemas
// ============================================================================

/**
 * @form Create Code Exercise
 * @route POST /api/v1/documents/:id/exercises
 */
const createCodeExerciseSchema = z.object({
  type: z.literal("code"),
  data: z.object({
    prompt: z.string().min(1, "required"),
    language: z.enum(["javascript", "typescript"], "required"),
    initialCode: z.string(),
    expectedOutput: z.string().min(1, "required"),
  }),
});

/**
 * @form Create Quiz Exercise
 * @route POST /api/v1/documents/:id/exercises
 */
const createQuizExerciseSchema = z.object({
  type: z.literal("quiz"),
  data: z.object({
    question: z.string().min(1, "required"),
    options: z.array(z.string().min(1)).min(2).max(6),
    correctIndex: z.number().int().min(0),
  }),
});

export const createExerciseSchema = z.discriminatedUnion("type", [
  createCodeExerciseSchema,
  createQuizExerciseSchema,
]);

export type CreateExerciseFormData = z.infer<typeof createExerciseSchema>;

/**
 * @form Submit Code Answer
 * @route POST /api/v1/exercises/:id/submit
 */
const submitCodeAnswerSchema = z.object({
  type: z.literal("code"),
  code: z.string().min(1, "required"),
});

/**
 * @form Submit Quiz Answer
 * @route POST /api/v1/exercises/:id/submit
 */
const submitQuizAnswerSchema = z.object({
  type: z.literal("quiz"),
  answerIndex: z.number().int().min(0),
});

export const submitAnswerSchema = z.discriminatedUnion("type", [
  submitCodeAnswerSchema,
  submitQuizAnswerSchema,
]);

export type SubmitAnswerFormData = z.infer<typeof submitAnswerSchema>;
