import type { FollowStatus } from "./base";

// =============================================================================
// PROFILE TYPES
// =============================================================================

/**
 * Social links for profiles
 */
export interface SocialLinks {
  twitter?: string;
  github?: string;
  linkedin?: string;
  instagram?: string;
  bluesky?: string;
  website?: string;
}

/** A job on the profile. Months as "YYYY-MM"; end null while current. */
export interface Experience {
  title: string;
  company: string;
  location?: string | null;
  start: string;
  end: string | null;
  description?: string | null;
}

/**
 * Profile entity
 */
export interface Profile {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  bioPrivate: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  /** Document cover look (CoverImageSettings), partial. */
  coverSettings: Record<string, unknown> | null;
  socialLinks: SocialLinks | null;
  experiences: Experience[];
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Public profile (GET /api/v1/profiles/:username).
 * Backend schema has no id: username, displayName, bio, bioPrivate, avatarUrl,
 * socialLinks, createdAt, isPrivate, isFollowing, followStatus.
 */
export interface ProfilePublic {
  username: string;
  displayName: string | null;
  bio: string | null;
  bioPrivate: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  /** Document cover look (CoverImageSettings), partial. */
  coverSettings: Record<string, unknown> | null;
  socialLinks: SocialLinks | null;
  experiences: Experience[];
  isPrivate: boolean;
  isFollowing: boolean | null; // null = no authenticated viewer / self
  followStatus: FollowStatus;
  createdAt: string;
  /** The viewer is this profile's owner (false without a session). */
  isSelf: boolean;
  followersCount: number;
  followingCount: number;
}

/**
 * Public profile with extended info (for followers) — same wire shape as
 * ProfilePublic, kept as a separate type for downstream readability.
 */
export interface ProfileExtended extends ProfilePublic {}

/**
 * PATCH /api/v1/profiles/me
 */
export interface UpdateProfileRequest {
  username?: string;
  displayName?: string | null;
  bio?: string | null;
  bioPrivate?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  coverSettings?: Record<string, unknown> | null;
  socialLinks?: SocialLinks | null;
  experiences?: Experience[];
  isPrivate?: boolean;
}

/**
 * Response de GET /api/v1/profiles/me (FullProfile do backend).
 * Não usa Profile diretamente: o server omite id/userId e acrescenta
 * email/emailVerified/role/isFollowing/followStatus.
 */
export interface ProfileMe {
  username: string;
  displayName: string | null;
  bio: string | null;
  bioPrivate: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  /** Document cover look (CoverImageSettings), partial. */
  coverSettings: Record<string, unknown> | null;
  socialLinks: SocialLinks | null;
  experiences: Experience[];
  createdAt: string;
  isPrivate: boolean;
  isFollowing: boolean | null;
  followStatus: "accepted" | "pending" | "rejected" | null;
  email: string;
  emailVerified: boolean;
  role: "user" | "admin";
}

// =============================================================================
// FOLLOWS TYPES
// =============================================================================

/**
 * Pending follow request (GET /api/v1/follows/requests).
 */
export interface FollowRequest {
  id: string;
  follower: FollowProfile;
  createdAt: string;
}

/**
 * Profile with follow info
 */
export interface ProfileWithFollow extends Profile {
  isFollowing: boolean | null; // null = unauthenticated
  followStatus: FollowStatus;
  followersCount: number;
  followingCount: number;
}

/** A profile in a follower/following list. */
export interface FollowProfile {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  /** Document cover look (CoverImageSettings), partial. */
  coverSettings: Record<string, unknown> | null;
}

/**
 * GET /api/v1/profiles/:username/followers|following. `hidden` when the
 * profile is private and the viewer may not see it.
 */
export interface FollowList {
  hidden?: boolean;
  count: number;
  items: Array<{
    follower?: FollowProfile;
    following?: FollowProfile;
    createdAt: string;
  }>;
}
