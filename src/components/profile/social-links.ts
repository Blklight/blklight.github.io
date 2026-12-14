import type { SocialLinks } from "@/types/api.types";

export type NetworkGroup = "video" | "dev" | "design" | "writing";

export interface Network {
  key: string;
  label: string;
  /** svgl.app mark in public/social; null draws a monogram (the site draws a globe). */
  icon: string | null;
  /** Has an `-on-dark` variant for dark surfaces. */
  dark?: boolean;
  /** Profile URL a bare handle is appended to; without one, only a full URL works. */
  base?: string;
  /** Offered under "Outras redes"; the main ones have none. */
  group?: NetworkGroup;
}

export const NETWORKS: Network[] = [
  { key: "website", label: "Site", icon: null },
  {
    key: "github",
    label: "GitHub",
    icon: "github",
    dark: true,
    base: "https://github.com/",
  },
  { key: "twitter", label: "X", icon: "x", dark: true, base: "https://x.com/" },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: "linkedin",
    base: "https://www.linkedin.com/in/",
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: "instagram",
    base: "https://www.instagram.com/",
  },
  {
    key: "bluesky",
    label: "Bluesky",
    icon: "bluesky",
    base: "https://bsky.app/profile/",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: "youtube",
    base: "https://www.youtube.com/@",
    group: "video",
  },
  {
    key: "twitch",
    label: "Twitch",
    icon: "twitch",
    base: "https://www.twitch.tv/",
    group: "video",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: "tiktok",
    dark: true,
    base: "https://www.tiktok.com/@",
    group: "video",
  },
  {
    key: "gitlab",
    label: "GitLab",
    icon: "gitlab",
    base: "https://gitlab.com/",
    group: "dev",
  },
  {
    key: "codepen",
    label: "CodePen",
    icon: null,
    base: "https://codepen.io/",
    group: "dev",
  },
  {
    key: "devto",
    label: "dev.to",
    icon: "devto",
    dark: true,
    base: "https://dev.to/",
    group: "dev",
  },
  {
    key: "stackoverflow",
    label: "Stack Overflow",
    icon: "stackoverflow",
    group: "dev",
  },
  {
    key: "dribbble",
    label: "Dribbble",
    icon: "dribbble",
    base: "https://dribbble.com/",
    group: "design",
  },
  {
    key: "behance",
    label: "Behance",
    icon: "behance",
    base: "https://www.behance.net/",
    group: "design",
  },
  {
    key: "figma",
    label: "Figma",
    icon: "figma",
    base: "https://www.figma.com/@",
    group: "design",
  },
  {
    key: "medium",
    label: "Medium",
    icon: null,
    base: "https://medium.com/@",
    group: "writing",
  },
  { key: "substack", label: "Substack", icon: null, group: "writing" },
  { key: "mastodon", label: "Mastodon", icon: "mastodon", group: "writing" },
  {
    key: "threads",
    label: "Threads",
    icon: "threads",
    dark: true,
    base: "https://www.threads.net/@",
    group: "writing",
  },
  { key: "discord", label: "Discord", icon: "discord", group: "writing" },
];

export const NETWORK_GROUPS: NetworkGroup[] = [
  "video",
  "dev",
  "design",
  "writing",
];

const BY_KEY = new Map(NETWORKS.map((n) => [n.key, n]));
export const networkOf = (key: string) => BY_KEY.get(key);

/** What the field shows before the handle, e.g. "github.com/". */
export const handlePrefix = (n: Network) =>
  n.base?.replace(/^https:\/\/(www\.)?/, "") ?? null;

/** Links as the owner typed them: a full http(s) URL, or a handle on a known network. */
export function socialHrefs(links: SocialLinks | null) {
  return Object.entries(links ?? {}).flatMap(([network, raw]) => {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) return [];
    if (/^https?:\/\/\S+$/.test(value))
      return [
        {
          network,
          href: value,
          display: value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        },
      ];
    const base = networkOf(network)?.base;
    const handle = value.replace(/^@/, "");
    if (!base || !/^[\w.-]+$/.test(handle)) return [];
    return [{ network, href: base + handle, display: `@${handle}` }];
  });
}
