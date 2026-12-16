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
  "contracts",
  "notebook",
  "graph",
  "reading",
  "archived",
  "new",
  "c",
  "clients",
  "brand",
  "calculator",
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
  "about",
  "profile",
  "privacy",
  "security",
  "preferences",
] as const;

export type RouteKey = (typeof ROUTE_KEYS)[number] | "home";
export type Crumb = { key: RouteKey } | { text: string };

const KEYS = new Set<string>(ROUTE_KEYS);
// The dynamic segment after these is an id (cuid, UUID or token), never shown.
const ID_PARENTS = new Set([
  "contracts",
  "notebook",
  "edit",
  "book",
  "trail",
  "invoices",
  "users",
  "apps",
  "f",
  "c",
]);

/** The current path as readable steps: fixed segments by i18n key, `@user`, slugs as words, ids left out. */
export function routeCrumbs(pathname: string): Crumb[] {
  const parts = pathname.split("/").filter(Boolean);
  if (!parts.length) return [{ key: "home" }];
  return parts.flatMap((part, i): Crumb[] => {
    if (KEYS.has(part)) return [{ key: part as RouteKey }];
    if (i === 0) return [{ text: `@${part}` }];
    if (ID_PARENTS.has(parts[i - 1])) return [];
    return [{ text: part.replaceAll("-", " ") }];
  });
}
