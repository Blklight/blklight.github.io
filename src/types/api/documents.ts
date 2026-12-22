import type { DocumentStatus, DocumentType, Typography } from "./base";
import type { ExerciseLevel, ExerciseSummary } from "./exercises";
import type { JsonBody, Query } from "./spec";

// =============================================================================
// DOCUMENT TYPES
// =============================================================================

/**
 * Authorship signature (set on publish, null while draft)
 */
export interface Authorship {
  authorName: string;
  username: string;
  userHash: string;
  documentHash: string;
  publicIdentifier: string;
  hmac: string;
  signedAt: string;
}

/**
 * Document card for the public feed (DOCUMENT_CARD_SCHEMA).
 * Differs from DocumentFull: flat `likesCount` (no per-viewer `likedByMe`),
 * partial authorship (only publicIdentifier), and NO status/updatedAt/createdAt.
 */
export interface DocumentCard {
  id: string;
  title: string;
  abstract: string | null;
  coverImageUrl: string | null;
  slug: string;
  typeName: DocumentType;
  publishedAt: string;
  author: DocumentAuthor;
  authorship: {
    publicIdentifier: string;
  };
  likesCount: number;
  category: CategorySummary | null;
  tags: TagSummary[];
  /** Organization the document is published under, null when it is personal. */
  organization: OrganizationRef | null;
  /** Distinct levels of a tutorial's quizzes and practices, in no order. */
  exerciseLevels?: ExerciseLevel[];
  /** A tutorial worth a grade. */
  isAssessment?: boolean;
  /** Design preview; present on the public and organization feeds. */
  style?: DocumentCardStyle | null;
}

/** Subset of DocumentStyle the feed returns for card previews. */
export interface DocumentCardStyle {
  typography: Typography;
  paperStyle: Record<string, unknown> | null;
  paperTexture: Record<string, unknown> | null;
  coverSettings?: Record<string, unknown> | null;
  cardSettings?: Record<string, unknown> | null;
}

/**
 * Document author (minimal profile for document cards, AUTHOR_SCHEMA).
 * The public schemas never expose a profile id here.
 */
export interface DocumentAuthor {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/**
 * Organization reference embedded in document payloads (ORGANIZATION_REF_SCHEMA).
 *
 * The backend resolves the organization of a document to this reduced shape
 * (id + handle + display name); the owner handle `orgname` is what the
 * public routes use (`/org/:orgname`).
 */
export interface OrganizationRef {
  id: string;
  orgname: string;
  name: string;
}

/**
 * GET /api/v1/documents/me
 *
 * Lightweight summary of one of the current user's documents (no content
 * or style). Used for listing my documents.
 */
export interface DocumentSummary {
  id: string;
  title: string;
  abstract: string | null;
  status: DocumentStatus;
  typeName: DocumentType;
  slug: string;
  coverImageUrl: string | null;
  authorship: Authorship | null;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  /** Organization the document belongs to, null when it is personal. */
  organization: OrganizationRef | null;
}

/**
 * Document full response for GET /:username/:slug (DOCUMENT_FULL_SCHEMA).
 * Differs from DocumentCard: nested `likes` (per-viewer `likedByMe`), full
 * authorship, content/style/exercises, and NO status/updatedAt/createdAt.
 */
export interface DocumentFull {
  id: string;
  title: string;
  abstract: string | null;
  content: Record<string, unknown> | null;
  coverImageUrl: string | null;
  /** A project's fact sheet; null until the author fills it. */
  projectSheet?: Record<string, unknown> | null;
  /** A tutorial worth a grade. */
  isAssessment?: boolean;
  slug: string;
  typeName: DocumentType;
  publishedAt: string;
  updatedAt: string;
  author: DocumentAuthor;
  style: DocumentStyle;
  authorship: Authorship | null;
  likes: {
    likesCount: number;
    likedByMe: boolean | null; // null = unauthenticated
  };
  category: CategorySummary | null;
  tags: TagSummary[];
  exercises?: ExerciseSummary[];
  /** Organization the document is published under, null when it is personal. */
  organization: OrganizationRef | null;
}

/**
 * Document style settings
 */
export interface DocumentStyle {
  typography: Typography;
  paperStyle: Record<string, unknown> | null;
  paperTexture: Record<string, unknown> | null;
  coverSettings: Record<string, unknown> | null;
  cardSettings?: Record<string, unknown> | null;
  documentHeader: Record<string, unknown> | null;
  documentFooter: Record<string, unknown> | null;
  documentSignature: Record<string, unknown> | null;
}

/**
 * Document style template
 */
export interface DocumentStyleTemplate {
  id: string;
  authorId: string;
  name: string;
  documentType: DocumentType | null;
  typography: Typography;
  paperStyle: Record<string, unknown> | null;
  paperTexture: Record<string, unknown> | null;
  documentHeader: Record<string, unknown> | null;
  documentFooter: Record<string, unknown> | null;
  createdAt: string;
}

/**
 * POST /api/v1/documents
 *
 * @example
 * ```typescript
 * const response = await fetch('/api/v1/documents', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json',
 *     'Authorization': `Bearer ${accessToken}`
 *   },
 *   body: JSON.stringify({
 *     title: 'My Article',
 *     type: 'article',
 *     content: { type: 'doc', content: [...] }
 *   })
 * });
 * ```
 */
export type CreateDocumentRequest = JsonBody<"/api/v1/documents/", "post">;

/**
 * PATCH /api/v1/documents/:id
 */
export type UpdateDocumentRequest = JsonBody<"/api/v1/documents/{id}", "patch">;

/**
 * Full document returned by POST /api/v1/documents (201),
 * PATCH /api/v1/documents/:id and PATCH /api/v1/documents/:id/publish.
 * Distinct from DocumentFull (public read shape): includes authorId/typeId/
 * status/createdAt/updatedAt and a nested `style` object.
 */
export interface DocumentWithStyle {
  id: string;
  authorId: string;
  typeId: string;
  typeName: string;
  status: DocumentStatus;
  title: string;
  abstract: string | null;
  content: Record<string, unknown> | null;
  coverImageUrl: string | null;
  /** A project's fact sheet; null until the author fills it. */
  projectSheet?: Record<string, unknown> | null;
  /** A tutorial worth a grade. */
  isAssessment?: boolean;
  slug: string;
  authorship: Authorship | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  style: DocumentStyle;
  /** Organization the document belongs to, null when it is personal. */
  organization: OrganizationRef | null;
}

/**
 * GET /api/v1/documents/:id (auth, owner) — MyDocumentDetail.
 * Like DocumentWithStyle plus category and tags. NOTE: POST/PATCH/publish
 * responses only carry DOCUMENT_WITH_STYLE_SCHEMA (no category/tags), so this
 * type is ONLY guaranteed on the GET detail response.
 */
export interface MyDocumentDetail extends DocumentWithStyle {
  category: CategorySummary | null;
  tags: TagSummary[];
}

/**
 * Feed query parameters
 */
export type FeedQuery = Query<"/api/v1/documents/", "get">;

/**
 * One page of the public feed (GET /api/v1/documents).
 * Not the same shape as PaginatedResult<T>: the feed also reports `total`,
 * which counts only the documents visible to the current viewer.
 */
export interface FeedResult {
  items: DocumentCard[];
  nextCursor: string | null;
  total: number;
}

// =============================================================================
// CATEGORY & TAG TYPES
// =============================================================================

/**
 * Category entity
 */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  createdAt: string;
  children?: Category[];
  /** Documents filed under it (list endpoint only). */
  documentCount?: number;
}

/**
 * Category summary (for document cards)
 */
export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

/**
 * Tag entity
 */
export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

/**
 * Tag summary (for document cards)
 */
export interface TagSummary {
  id: string;
  name: string;
  slug: string;
}

// =============================================================================
// ORGANIZATION TYPES
// =============================================================================

/**
 * Organization entity (ORGANIZATION_SCHEMA).
 *
 * `orgname` is the public handle used by the `/org/:orgname` routes;
 * `name` is the display name shown in the UI.
 */
export interface Organization {
  id: string;
  ownerId: string;
  name: string;
  orgname: string;
  description: string | null;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Organization the current user belongs to (GET /api/v1/organizations/me).
 *
 * The membership role is only known by the backend on this listing, so it is
 * not part of the shared `Organization` shape.
 */
export interface MyOrganization extends Organization {
  myRole: OrganizationRole;
}

/**
 * Role of the current user inside an organization.
 */
export type OrganizationRole = "owner" | "admin" | "member";

// =============================================================================
// LIKES & BOOKMARKS TYPES
// =============================================================================

/**
 * Toggle like response
 */
export interface ToggleLikeResult {
  liked: boolean;
  likesCount: number;
}

/**
 * Likes response
 */
export interface LikesResponse {
  likesCount: number;
  likedByMe: boolean | null; // null = unauthenticated
}

/**
 * Bookmark result
 */
export interface BookmarkResult {
  bookmarked: boolean;
}

/**
 * Bookmark item
 */
export interface BookmarkItem {
  id: string;
  document: DocumentCard;
  createdAt: string;
}
