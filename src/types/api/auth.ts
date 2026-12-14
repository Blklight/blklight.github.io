import type { ProfileMe } from "./profile";
import type { JsonBody } from "./spec";

// =============================================================================
// AUTH TYPES
// =============================================================================

/**
 * POST /api/v1/auth/register
 *
 * @example
 * ```typescript
 * const response = await fetch('/api/v1/auth/register', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({
 *     email: 'user@example.com',
 *     username: 'johndoe',
 *     password: 'SecurePass123!'
 *   })
 * });
 * ```
 */
export type RegisterRequest = JsonBody<"/api/v1/auth/register", "post">;

/**
 * POST /api/v1/auth/login
 *
 * @example
 * ```typescript
 * const response = await fetch('/api/v1/auth/login', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({
 *     identifier: 'user@example.com', // or username
 *     password: 'SecurePass123!'
 *   })
 * });
 * ```
 */
export type LoginRequest = JsonBody<"/api/v1/auth/login", "post">;

export type ChangePasswordRequest = JsonBody<
  "/api/v1/auth/change-password",
  "post"
>;

/**
 * GET /api/v1/auth/account — how the signed-in account can log in.
 */
export interface LoginMethods {
  hasPassword: boolean;
  providers: OAuthProvider[];
}

export type OAuthProvider = "github" | "google";

/**
 * Authentication response
 */
export interface AuthSessionProfile {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isPrivate: boolean;
}

/**
 * Login/register response. Kept by hand: the spec's response schemas carry no
 * `required`, so the generated shape makes every field optional.
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
  profile: AuthSessionProfile;
  apps: string[];
}

/**
 * Refresh token response
 */
export interface RefreshResponse {
  accessToken: string;
  user?: User | null;
  profile?: ProfileMe | null;
  apps?: string[] | null;
}

/**
 * OAuth user (internal)
 */
export interface OAuthUser {
  id: string;
  email: string;
  name: string;
  login?: string;
}

// =============================================================================
// USER TYPES
// =============================================================================

/**
 * User entity (private - not exposed in API responses)
 */
export interface User {
  id: string;
  email: string;
  username: string;
  emailVerified: boolean;
  role: "user" | "admin";
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt?: string;
}
