import { z } from "zod";
import { passwordSchema } from "./shared";

// ============================================================================
// Auth Schemas
// ============================================================================

/**
 * @form Register
 * @route POST /api/v1/auth/register
 * @fields email, username, password, confirmPassword
 */
export const registerSchema = z
  .object({
    email: z
      .string()
      .min(1, "required")
      .email("invalid_email")
      .transform((e) => e.toLowerCase().trim()),
    username: z
      .string()
      .min(3, "too_short")
      .max(30, "too_long")
      .regex(/^[a-zA-Z0-9_]+$/, "invalid_format"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwords_must_match",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

/**
 * @form Login
 * @route POST /api/v1/auth/login
 * @fields identifier, password
 */
export const loginSchema = z.object({
  identifier: z.string().min(1, "required"),
  password: z.string().min(1, "required"),
  // "Lembrar de mim": backend uses the longer refresh TTL when true.
  rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * @form Onboarding
 * @route POST /api/v1/auth/onboarding
 * @fields username
 */
export const onboardingSchema = z.object({
  username: z
    .string()
    .min(3, "too_short")
    .max(30, "too_long")
    .regex(/^[a-zA-Z0-9_]+$/, "invalid_format"),
});

export type OnboardingFormData = z.infer<typeof onboardingSchema>;

/**
 * @form Forgot Password
 * @route POST /api/v1/auth/forgot-password
 * @fields email
 */
export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "required").email("invalid_email"),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

/**
 * @form Reset Password
 * @route POST /api/v1/auth/reset-password
 * @fields token, password, confirmPassword
 */
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwords_must_match",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

/**
 * @form Verify Email
 * @route POST /api/v1/auth/verify-email
 * @fields token
 */
export const verifyEmailSchema = z.object({
  token: z.string().min(1, "required"),
});

export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;

// ============================================================================
// Profile Schemas
// ============================================================================

/**
 * @form Update Profile
 * @route PATCH /api/v1/profiles/me
 * @fields username, displayName, bio, bioPrivate, avatarUrl, socialLinks, isPrivate
 */
export const updateProfileSchema = z.object({
  username: z
    .string()
    .min(3, "too_short")
    .max(30, "too_long")
    .regex(/^[a-zA-Z0-9_]+$/, "invalid_format")
    .optional(),
  displayName: z.string().max(50).nullable().optional(),
  bio: z.string().max(300).nullable().optional(),
  bioPrivate: z.string().max(150).nullable().optional(),
  avatarUrl: z.string().url("invalid_url").nullable().optional(),
  socialLinks: z
    .object({
      twitter: z.string().url("invalid_url").optional(),
      github: z.string().url("invalid_url").optional(),
      linkedin: z.string().url("invalid_url").optional(),
      website: z.string().url("invalid_url").optional(),
    })
    .nullable()
    .optional(),
  isPrivate: z.boolean().optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
