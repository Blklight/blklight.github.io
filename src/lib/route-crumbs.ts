export const ROUTE_KEYS = [
  "feed",
  "dashboard",
  "write",
  "edit",
  "book",
  "trail",
  "preview",
  "account",
  "apps",
  "invoices",
  "clients",
  "brand",
  "books",
  "trails",
  "admin",
  "users",
  "chat",
  "auth",
  "onboarding",
  "design",
  "examples",
  "masks",
  "lab",
  "components",
  "org",
  "f",
  "article",
  "tutorial",
  "project",
  "note",
  "contract",
  "signature",
  "badge",
  "typography",
  "dossier",
  "anatomy",
  "covers",
  "cards",
] as const;

export type RouteKey = (typeof ROUTE_KEYS)[number] | "home";
export type Crumb = { key: RouteKey } | { text: string };

const KEYS = new Set<string>(ROUTE_KEYS);
// shortcut: ids are spotted by shape (UUID or long hex token); a route with another id format would show it as text.
const ID =
  /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{16,})$/i;

/** The current path as readable steps: fixed segments by i18n key, `@user`, slugs as words, ids left out. */
export function routeCrumbs(pathname: string): Crumb[] {
  const parts = pathname.split("/").filter(Boolean);
  if (!parts.length) return [{ key: "home" }];
  return parts.flatMap((part, i): Crumb[] => {
    if (KEYS.has(part)) return [{ key: part as RouteKey }];
    if (i === 0) return [{ text: `@${part}` }];
    if (ID.test(part)) return [];
    return [{ text: part.replaceAll("-", " ") }];
  });
}
