import { z } from "zod";

// ============================================================================
// Admin Platform App Schemas
// ============================================================================

/**
 * @form Create Platform App (Admin)
 * @route POST /api/v1/platform-apps
 * @fields slug, name, accessMode, description, iconUrl, tagline, category
 */
export const createPlatformAppSchema = z.object({
  slug: z
    .string()
    .min(1, "required")
    .max(50, "too_long")
    .regex(/^[a-z0-9-]+$/, "invalid_format"),
  name: z.string().min(1, "required").max(100, "too_long"),
  accessMode: z.enum(["open", "beta"], "required"),
  description: z.string().max(500, "too_long").optional(),
  iconUrl: z.string().url("invalid_url").optional(),
  tagline: z.string().max(200, "too_long").optional(),
  category: z.string().max(100, "too_long").optional(),
});

export type CreatePlatformAppFormData = z.infer<typeof createPlatformAppSchema>;

/**
 * @form Update Platform App (Admin)
 * @route PATCH /api/v1/platform-apps/:id
 * @fields name, description, accessMode, iconUrl, tagline, category, isActive
 */
export const updatePlatformAppSchema = z.object({
  name: z.string().min(1, "required").max(100, "too_long").optional(),
  description: z.string().max(500, "too_long").optional(),
  accessMode: z.enum(["open", "beta"], "required").optional(),
  iconUrl: z.string().url("invalid_url").optional(),
  tagline: z.string().max(200, "too_long").optional(),
  category: z.string().max(100, "too_long").optional(),
  isActive: z.boolean().optional(),
});

export type UpdatePlatformAppFormData = z.infer<typeof updatePlatformAppSchema>;

/**
 * @form Create App Invite (Admin)
 * @route POST /api/v1/platform-apps/:appId/invites
 * @fields profileId
 */
export const createAppInviteSchema = z.object({
  profileId: z.string().min(1, "required"),
});

export type CreateAppInviteFormData = z.infer<typeof createAppInviteSchema>;
