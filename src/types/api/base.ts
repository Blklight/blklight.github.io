// =============================================================================
// SHARED BASE TYPES
// =============================================================================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  message: string;
}

/**
 * API error details
 */
export interface ApiError {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

/**
 * Validation error response
 */
export interface ApiValidationError extends ApiError {
  code: "VALIDATION_ERROR";
  fields: Record<string, string>;
}

/**
 * Paginated result wrapper
 */
export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
}

// =============================================================================
// ENUMS & CONSTANTS
// =============================================================================

/**
 * Note and journal colors (Tailwind CSS color names)
 */
export type NoteColor =
  | "slate"
  | "gray"
  | "zinc"
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "rose";

/**
 * Document status
 */
export type DocumentStatus = "draft" | "published" | "archived";

/**
 * Document types
 */
export type DocumentType =
  | "article"
  | "tutorial"
  | "contract"
  | "project"
  | "note";

/**
 * Note types
 */
export type NoteType = "text" | "code" | "list";

/**
 * Book status
 */
export type BookStatus = "draft" | "published";

/**
 * Follow status
 */
export type FollowStatus = "accepted" | "pending" | "rejected" | null;

/**
 * Typography options
 */
export type Typography = "sans" | "serif" | "mono" | "geometric";

/**
 * Exercise types
 */
export type ExerciseType = "code" | "quiz";

/**
 * Supported programming languages for exercises
 */
export type SupportedLanguage = "javascript" | "typescript";
