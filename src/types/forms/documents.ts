import { z } from "zod";

// ============================================================================
// Document Schemas
// ============================================================================

/**
 * @form Create Document
 * @route POST /api/v1/documents
 * @fields title, abstract, type, slug, categoryId, tags
 */
export const createDocumentSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long"),
  abstract: z.string().max(500, "too_long").nullable().optional(),
  type: z.enum(
    ["article", "tutorial", "contract", "project", "note"],
    "required",
  ),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "invalid_format")
    .max(100, "too_long")
    .optional(),
  categoryId: z.string().nullable().optional(),
  tags: z.array(z.string().min(1).max(30)).max(5, "too_many_items").optional(),
});

export type CreateDocumentFormData = z.infer<typeof createDocumentSchema>;

/**
 * @form Update Document
 * @route PATCH /api/v1/documents/:id
 * @fields title, abstract, type, slug, categoryId, tags, typography, paperStyle, etc.
 */
export const updateDocumentSchema = z.object({
  title: z.string().min(1, "required").max(200, "too_long").optional(),
  abstract: z.string().max(500, "too_long").nullable().optional(),
  type: z
    .enum(["article", "tutorial", "contract", "project", "note"])
    .optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "invalid_format")
    .max(100, "too_long")
    .optional(),
  categoryId: z.string().nullable().optional(),
  tags: z.array(z.string().min(1).max(30)).max(5, "too_many_items").optional(),
  typography: z.enum(["sans", "serif", "mono"]).optional(),
  paperStyle: z.record(z.string(), z.unknown()).nullable().optional(),
  paperTexture: z.record(z.string(), z.unknown()).nullable().optional(),
  coverSettings: z.record(z.string(), z.unknown()).nullable().optional(),
  documentHeader: z.record(z.string(), z.unknown()).nullable().optional(),
  documentFooter: z.record(z.string(), z.unknown()).nullable().optional(),
});

export type UpdateDocumentFormData = z.infer<typeof updateDocumentSchema>;

// ============================================================================
// Category Schemas
// ============================================================================

/**
 * @form Create Category
 * @route POST /api/v1/categories
 * @fields name, description, parentId
 */
export const createCategorySchema = z.object({
  name: z.string().min(1, "required").max(50, "too_long"),
  description: z.string().max(200, "too_long").nullable().optional(),
  parentId: z.string().nullable().optional(),
});

export type CreateCategoryFormData = z.infer<typeof createCategorySchema>;

/**
 * @form Update Category
 * @route PATCH /api/v1/categories/:id
 * @fields name, description, parentId
 */
export const updateCategorySchema = z.object({
  name: z.string().min(1, "required").max(50, "too_long").optional(),
  description: z.string().max(200, "too_long").nullable().optional(),
  parentId: z.string().nullable().optional(),
});

export type UpdateCategoryFormData = z.infer<typeof updateCategorySchema>;
