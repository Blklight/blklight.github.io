import {
  BookOpen,
  FileSignature,
  Hammer,
  type LucideIcon,
  Newspaper,
  StickyNote,
} from "lucide-react";
import type { DocumentType } from "@/types/api.types";

interface TypeTheme {
  /** Non-color cue: the type stays identifiable when its ink is off. */
  icon: LucideIcon;
  /** Accent text on neutral surfaces (light and dark). */
  text: string;
  /** Solid accent surface with readable dark text. */
  solid: string;
  /** Low-alpha accent wash for text-only cards. */
  wash: string;
  /** Accent text on a dark (ink) surface. */
  onDark: string;
  /** sRGB 0..1 of the accent, for the SVG duotone filter. */
  rgb: [number, number, number];
}

// Yellow at low alpha turns olive over a dark page: the dark wash is a deep gold instead.
const YELLOW_WASH = "bg-cyber-yellow-50 dark:bg-[oklch(0.37_0.06_82)]";

export const TYPE_THEME: Record<DocumentType, TypeTheme> = {
  article: {
    icon: Newspaper,
    text: "text-cyber-yellow-700 dark:text-cyber-yellow-400",
    solid: "bg-cyber-yellow-400 text-dark",
    wash: YELLOW_WASH,
    onDark: "text-cyber-yellow-400",
    rgb: [0.992, 0.973, 0],
  },
  tutorial: {
    icon: BookOpen,
    text: "text-orange-500 dark:text-orange-400",
    solid: "bg-orange-400 text-dark",
    wash: "bg-orange-50 dark:bg-orange-400/10",
    onDark: "text-orange-400",
    rgb: [1, 0.427, 0],
  },
  project: {
    icon: Hammer,
    text: "text-magenta-500 dark:text-magenta-400",
    solid: "bg-magenta-400 text-dark",
    wash: "bg-magenta-50 dark:bg-magenta-400/10",
    onDark: "text-magenta-400",
    rgb: [1, 0.161, 1],
  },
  contract: {
    icon: FileSignature,
    text: "text-crimson-500 dark:text-crimson-400",
    solid: "bg-crimson-400 text-dark",
    wash: "bg-crimson-500/10 dark:bg-crimson-400/10",
    onDark: "text-crimson-400",
    rgb: [0.922, 0.118, 0.196],
  },
  note: {
    icon: StickyNote,
    text: "text-bluesky-500 dark:text-bluesky-400",
    solid: "bg-bluesky-400 text-dark",
    wash: "bg-bluesky-500/10 dark:bg-bluesky-400/10",
    onDark: "text-bluesky-400",
    rgb: [0.157, 0.675, 1],
  },
};

/** Types the public feed exposes (TCC: artigo amarelo, tutorial laranja, projeto magenta). */
export const FEED_TYPES = ["article", "tutorial", "project"] as const;

/** Known type for `type`, falling back to article like `typeTheme`; use it to pick `kinds.<type>` messages. */
export const typeKey = (type: string): DocumentType =>
  type in TYPE_THEME ? (type as DocumentType) : "article";

export const typeTheme = (type: string): TypeTheme => TYPE_THEME[typeKey(type)];

/** The type's accent as #rrggbb (e.g. a reader's notes on that document). */
export const typeHex = (type: string): string =>
  `#${typeTheme(type)
    .rgb.map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export interface Surface {
  id: string;
  /** Solid surface with dark ink on top. */
  solid: string;
  /** Pale tint for text-first cards. */
  wash: string;
  /** Accent text on light surfaces. */
  text: string;
  /** Accent text on ink surfaces. */
  onDark: string;
  /**
   * Dither dots on the pale wash: the solid's own step, so ink text over a
   * dot still has the solid's contrast (>= 5.15:1).
   */
  dot: string;
  /** sRGB 0..1, for the SVG duotone filter. */
  rgb: [number, number, number];
}

/**
 * Card surfaces, independent of the document type: the type keeps its color on
 * the tab, the card body can wear any of these.
 */
export const SURFACES: Surface[] = [
  {
    id: "ultravioleta",
    dot: "text-blklight-300",
    solid: "bg-blklight-300 text-dark",
    wash: "bg-blklight-50 dark:bg-blklight-400/10",
    text: "text-blklight-600 dark:text-blklight-300",
    onDark: "text-blklight-300",
    rgb: [0.416, 0.302, 1],
  },
  {
    id: "ceu",
    dot: "text-bluesky-300",
    solid: "bg-bluesky-300 text-dark",
    wash: "bg-bluesky-50 dark:bg-bluesky-400/10",
    text: "text-bluesky-600 dark:text-bluesky-300",
    onDark: "text-bluesky-300",
    rgb: [0.157, 0.675, 1],
  },
  {
    id: "amarelo",
    dot: "text-cyber-yellow-400",
    solid: "bg-cyber-yellow-400 text-dark",
    wash: YELLOW_WASH,
    text: "text-cyber-yellow-700 dark:text-cyber-yellow-300",
    onDark: "text-cyber-yellow-400",
    rgb: [0.992, 0.973, 0],
  },
  {
    id: "laranja",
    dot: "text-orange-400",
    solid: "bg-orange-400 text-dark",
    wash: "bg-orange-50 dark:bg-orange-400/10",
    text: "text-orange-600 dark:text-orange-300",
    onDark: "text-orange-400",
    rgb: [1, 0.427, 0],
  },
  {
    id: "magenta",
    dot: "text-magenta-300",
    solid: "bg-magenta-300 text-dark",
    wash: "bg-magenta-50 dark:bg-magenta-400/10",
    text: "text-magenta-600 dark:text-magenta-300",
    onDark: "text-magenta-400",
    rgb: [1, 0.161, 1],
  },
  {
    id: "carmim",
    dot: "text-crimson-300",
    solid: "bg-crimson-300 text-dark",
    wash: "bg-crimson-50 dark:bg-crimson-400/10",
    text: "text-crimson-600 dark:text-crimson-300",
    onDark: "text-crimson-400",
    rgb: [0.922, 0.118, 0.196],
  },
  {
    id: "esmeralda",
    dot: "text-emerald-300",
    solid: "bg-emerald-300 text-dark",
    wash: "bg-emerald-50 dark:bg-emerald-400/10",
    text: "text-emerald-700 dark:text-emerald-300",
    onDark: "text-emerald-300",
    rgb: [0.204, 0.827, 0.6],
  },
  {
    id: "lima",
    dot: "text-lime-300",
    solid: "bg-lime-300 text-dark",
    wash: "bg-lime-50 dark:bg-lime-400/10",
    text: "text-lime-700 dark:text-lime-300",
    onDark: "text-lime-300",
    rgb: [0.745, 0.949, 0.392],
  },
  {
    id: "sepia",
    dot: "text-grey-medium",
    solid: "bg-sepia text-dark book:bg-sepia-medium",
    wash: "bg-sepia/60 dark:bg-sepia/10",
    text: "text-dark/70 dark:text-sepia",
    onDark: "text-sepia",
    rgb: [0.984, 0.941, 0.851],
  },
];

export const surfaceFor = (seed: number): Surface =>
  SURFACES[seed % SURFACES.length];
