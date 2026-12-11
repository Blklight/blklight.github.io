import type { SocialLinks } from "@/types/api.types";

const BASES: Record<string, string> = {
  github: "https://github.com/",
  twitter: "https://x.com/",
  linkedin: "https://www.linkedin.com/in/",
};

export const SOCIAL_LABELS: Record<string, string> = {
  website: "Site",
  github: "GitHub",
  twitter: "X",
  linkedin: "LinkedIn",
};

/** Links as the owner typed them: a full http(s) URL, or a handle on a known network. */
export function socialHrefs(links: SocialLinks | null) {
  return Object.entries(links ?? {}).flatMap(([network, raw]) => {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) return [];
    if (/^https?:\/\/\S+$/.test(value)) return [{ network, href: value }];
    const base = BASES[network];
    const handle = value.replace(/^@/, "");
    if (!base || !/^[\w.-]+$/.test(handle)) return [];
    return [{ network, href: base + handle }];
  });
}
