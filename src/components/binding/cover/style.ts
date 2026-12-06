import { getAccessibleTextColor } from "@/components/document/color-utils";
import type { BookFace, CoverStyle } from "@/types/api.types";

/** Real cover size (the shelf's), and the spine's width at that scale: fixed, whatever the page count. */
export const COVER_W = 630;
export const COVER_H = 808;
export const BOOK_SPINE_W = 96;

export const FACE_FAMILY: Record<BookFace, string> = {
  serif: 'var(--font-crimson), "Crimson Pro", ui-serif, Georgia, serif',
  sans: 'var(--font-inter), "Inter", ui-sans-serif, sans-serif',
  mono: 'var(--font-mono), "JetBrains Mono", ui-monospace, monospace',
};

export type ResolvedCover = CoverStyle & {
  face: BookFace;
  background: string;
  accent: string;
  /** Text colour that reads on the background (or white over an image). */
  ink: string;
};

const LEGACY_PALETTE: Record<string, string> = {
  oxblood: "#4a2522",
  ink: "#1b1f2a",
  forest: "#1f3a2a",
  ochre: "#c2902f",
  paper: "#ede8dc",
};

const DEFAULT = {
  model: "frame",
  background: "#1b2a4a",
  accent: "#c9a44c",
} as const;

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * The cover's style with every colour and the face filled in. Reads both the
 * current shape (with `mode`) and the palette shape saved before it.
 */
export function normalizeCoverStyle(
  raw: unknown,
  hasImage: boolean,
): ResolvedCover {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  let style: CoverStyle;
  if (typeof s.mode === "string") {
    style = { ...(s as unknown as CoverStyle) };
  } else if (raw) {
    style = {
      mode: hasImage ? "image" : "plain",
      background: LEGACY_PALETTE[String(s.palette)] ?? LEGACY_PALETTE.oxblood,
      ...Object.fromEntries(
        (["layout", "align", "shade", "filter", "focus"] as const)
          .filter((k) => s[k])
          .map((k) => [k, s[k]]),
      ),
    };
    if (s.face) style.face = s.face === "mono" ? "mono" : "serif";
  } else {
    style = hasImage
      ? { mode: "image" }
      : { mode: "model", model: DEFAULT.model };
  }
  if (style.mode === "image" && !hasImage) style = { ...style, mode: "plain" };
  if (style.mode === "model" && !style.model) style.model = DEFAULT.model;
  const background = HEX.test(style.background ?? "")
    ? (style.background as string)
    : DEFAULT.background;
  const accent = HEX.test(style.accent ?? "")
    ? (style.accent as string)
    : DEFAULT.accent;
  return {
    ...style,
    face: style.face ?? "serif",
    background,
    accent,
    ink:
      style.mode === "image" ? "#FFFFFF" : getAccessibleTextColor(background),
  };
}
