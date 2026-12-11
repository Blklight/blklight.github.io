import type { User } from "./auth";
import type { Profile } from "./profile";

// =============================================================================
// PLATFORM APPS & ONBOARDING
// =============================================================================

/**
 * App access mode
 * - 'open': any user can activate
 * - 'beta': requires accepted invite
 */
export type AccessMode = "open" | "beta";

/**
 * GET /api/v1/platform-apps
 *
 * Platform app available in the catalog
 */
export interface PlatformApp {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  accessMode: AccessMode;
  iconUrl: string | null;
  tagline: string | null;
  category: string | null;
  isActive: boolean;
  /** Open, or beta with an accepted invite for the signed-in viewer. Absent from older APIs. */
  canActivate?: boolean;
  createdAt: string;
}

/**
 * POST /api/v1/platform-apps/me
 *
 * Activate apps for the current user (by slug)
 */
export interface ActivateAppsRequest {
  apps: string[];
}

/**
 * Onboarding flow step
 * - 'username': OAuth account needs to pick a username
 * - 'apps': account needs to pick apps
 * - 'complete': onboarding is finished
 */
export type OnboardingStep = "username" | "apps" | "complete";

/**
 * GET /api/v1/auth/onboarding/status
 */
export interface OnboardingStatusData {
  step: OnboardingStep;
  user: User & { hasPassword: boolean };
  profile: Pick<
    Profile,
    "id" | "userId" | "username" | "displayName" | "avatarUrl" | "isPrivate"
  >;
  apps: string[];
}

// =============================================================================
// HEALTH CHECK
// =============================================================================

/**
 * Health check response
 */
export interface HealthResponse {
  status: "ok";
  uptime: number;
  timestamp: string;
}

// =============================================================================
// ADMIN & PLATFORM APP MANAGEMENT
// =============================================================================

/**
 * GET /api/v1/admin/overview
 *
 * Aggregate counts for the admin dashboard.
 */
export interface AdminOverview {
  users: { total: number; admins: number };
  chat: { servers: number; pendingMembers: number };
  apps: { active: number };
}

/**
 * Minimal profile nested inside an admin user list item.
 */
export interface AdminUserProfile {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/**
 * GET /api/v1/admin/users
 *
 * A single user row in the admin users list.
 */
export interface AdminUser {
  id: string;
  email: string;
  username: string;
  role: "user" | "admin";
  emailVerified: boolean;
  onboardingComplete: boolean;
  createdAt: string;
  deletedAt: string | null;
  profile: AdminUserProfile | null;
}

/**
 * The `user` payload nested inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserDetailUser {
  id: string;
  email: string;
  username: string;
  role: "user" | "admin";
  emailVerified: boolean;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

/**
 * The `profile` payload nested inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserDetailProfile {
  id: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  isPrivate: boolean;
}

/**
 * App link as returned inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserAppLink {
  slug: string;
  name: string;
}

/**
 * Chat server membership as returned inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserServerLink {
  name: string;
  role: string;
  status: string;
}

/**
 * Workspace as returned inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserWorkspace {
  id: string;
  name: string;
  type: "personal" | "team";
}

/**
 * Authorship signature as returned inside GET /api/v1/admin/users/:id.
 */
export interface AdminUserSignature {
  userHash: string;
  createdAt: string;
}

/**
 * GET /api/v1/admin/users/:id
 *
 * Full admin detail for a single user (nested shape, not flat).
 */
export interface AdminUserDetail {
  user: AdminUserDetailUser;
  profile: AdminUserDetailProfile | null;
  apps: AdminUserAppLink[];
  servers: AdminUserServerLink[];
  workspace: AdminUserWorkspace | null;
  signature: AdminUserSignature | null;
}

/**
 * Page-based pagination result, distinct from the cursor-based
 * PaginatedResult<T>. Do NOT merge these two shapes.
 */
export interface AdminPaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Query params for GET /api/v1/admin/users.
 * Note: `deleted` is a string ('true'|'false'), matching the raw querystring.
 */
export interface AdminUsersQueryParams {
  search?: string;
  role?: "user" | "admin";
  page?: number;
  limit?: number;
  deleted?: "true" | "false";
}

/**
 * PATCH /api/v1/admin/users/:id/role
 */
export interface UpdateUserRolePayload {
  role: "user" | "admin";
}

/**
 * Response data of PATCH /api/v1/admin/users/:id/role.
 * Either the updated user or `{ message: 'Role unchanged' }` when the
 * requested role equals the current one.
 */
export type UpdateUserRoleResult =
  | Pick<
      AdminUserDetailUser,
      "id" | "email" | "username" | "role" | "updatedAt"
    >
  | { message: string };

/**
 * POST /api/v1/platform-apps (admin only)
 *
 * Creates a platform app. `slug` and `name` are required. Returns the full
 * PlatformApp row.
 */
export interface CreatePlatformAppPayload {
  slug: string;
  name: string;
  description?: string | null;
  accessMode?: AccessMode;
  iconUrl?: string | null;
  tagline?: string | null;
  category?: string | null;
}

/**
 * PATCH /api/v1/platform-apps/:id (admin only)
 *
 * All fields optional. Returns the full PlatformApp row.
 */
export interface UpdatePlatformAppPayload {
  name?: string;
  description?: string | null;
  accessMode?: AccessMode;
  iconUrl?: string | null;
  tagline?: string | null;
  category?: string | null;
  isActive?: boolean;
}

/**
 * App invite row for a beta app.
 */
export interface AppInvite {
  id: string;
  appId: string;
  profileId: string;
  invitedBy: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  decidedAt: string | null;
}

/**
 * App invite joined with the invited profile's display info.
 */
export interface AppInviteWithProfile extends AppInvite {
  username: string;
  displayName: string | null;
}

/**
 * POST /api/v1/platform-apps/:appId/invites (admin only)
 */
export interface CreateAppInvitePayload {
  profileId: string;
}

/**
 * GET /api/v1/chat/servers/all (admin only)
 *
 * A single chat server row in the admin chat oversight list.
 * Includes an accepted member count via LEFT JOIN.
 */
export interface AdminChatServer {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  iconUrl: string | null;
  createdAt: string;
  memberCount: number;
}
