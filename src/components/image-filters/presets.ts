import { SURFACES, TYPE_THEME } from "@/components/feed/cards/card-theme";

/** Gradient map: the image goes gray through `matrix`, then each channel is remapped by its table. */
export interface ImageFilter {
  id: string;
  /** Project the preset came from; `blklight` = generated here. */
  source:
    | "blklight"
    | "ultimatemercer"
    | "allnew"
    | "blklight-example"
    | "ultimate-ideas";
  /** File name (and original filter id) in the source project. */
  name: string;
  matrix: string;
  r: string;
  g: string;
  b: string;
  space: "sRGB" | "linearRGB";
}

const LUMA =
  "0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0";
const GRAY_30 = "0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0 0 0 1 0";
const GRAY_33 = ".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 1 0";
/** Red channel copied to G and B, as some ultimatemercer filters do. */
const RED_AS_GRAY = "1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 1 0";
const INK = 0.145;

const duo = (id: string, rgb: [number, number, number]): ImageFilter => ({
  id: `duo-${id}`,
  source: "blklight",
  name: `duo-${id}`,
  matrix: LUMA,
  r: `${INK} ${rgb[0]}`,
  g: `${INK} ${rgb[1]}`,
  b: `${INK} ${rgb[2]}`,
  space: "sRGB",
});

export const IMAGE_FILTERS: ImageFilter[] = [
  ...Object.entries(TYPE_THEME).map(([type, theme]) => duo(type, theme.rgb)),
  ...SURFACES.map((surface) => duo(surface.id, surface.rgb)),
  {
    id: "duo-brand",
    source: "blklight",
    name: "duo-brand",
    matrix: LUMA,
    r: "0.071 0.416 0.157 0.969",
    g: "0.071 0.302 0.675 0.969",
    b: "0.071 1 1 0.969",
    space: "sRGB",
  },
  {
    id: "teal-orange",
    source: "blklight",
    name: "teal-orange",
    matrix: LUMA,
    r: "0.059 0.941 0.969",
    g: "0.231 0.541 0.925",
    b: "0.251 0.235 0.851",
    space: "sRGB",
  },
  {
    id: "night",
    source: "blklight",
    name: "night",
    matrix: LUMA,
    r: "0.039 0.157 0.969",
    g: "0.063 0.675 0.969",
    b: "0.188 1 0.969",
    space: "sRGB",
  },
  {
    id: "riso",
    source: "blklight",
    name: "riso",
    matrix: LUMA,
    r: "0.106 1 0.969",
    g: "0.247 0.282 0.957",
    b: "0.627 0.69 0.933",
    space: "sRGB",
  },
  {
    id: "old-gold",
    source: "ultimatemercer",
    name: "black-gold-grey",
    matrix: RED_AS_GRAY,
    r: "0.1 0.3 0.5 0.7 0.9",
    g: "0.1 0.28 0.45 0.65 0.88",
    b: "0.1 0.2 0.35 0.55 0.75",
    space: "sRGB",
  },
  {
    id: "uv-gold",
    source: "ultimatemercer",
    name: "black-gold-uv",
    matrix: GRAY_30,
    r: "0.0706 0.4157 0.7804 0.9176",
    g: "0.0706 0.302 0.6980 0.9176",
    b: "0.0706 1 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "crimson-cream",
    source: "ultimatemercer",
    name: "black-red",
    matrix: GRAY_30,
    r: "0.145 0.9216 0.851 0.9176",
    g: "0.145 0.1176 0.796 0.9176",
    b: "0.145 0.1961 0.690 0.9176",
    space: "sRGB",
  },
  {
    id: "uv-gold-warm",
    source: "ultimatemercer",
    name: "blklight-bluesky-white-black",
    matrix: RED_AS_GRAY,
    r: "0.0706 0.4157 0.7804 0.9176",
    g: "0.0706 0.302 0.6980 0.9176",
    b: "0.0706 1 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "gold-negative",
    source: "ultimatemercer",
    name: "grey-gold-black",
    matrix: RED_AS_GRAY,
    r: "0.9 0.7 0.5 0.3 0.1",
    g: "0.88 0.65 0.45 0.28 0.1",
    b: "0.75 0.55 0.35 0.2 0.1",
    space: "sRGB",
  },
  {
    id: "uv-sky",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt1 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 0.4157 0.1569 0.9686",
    g: "0.0706 0.302 0.6745 0.9686",
    b: "0.0706 1 1 0.9686",
    space: "sRGB",
  },
  {
    id: "ink-gold",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt2 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 0.7804 0.9176",
    g: "0.0706 0.6980 0.9176",
    b: "0.0706 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "crimson-light",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt4 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.9216 0.7804 0.9176",
    g: "0.1176 0.6980 0.9176",
    b: "0.1960 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "crimson-gold",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt5 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 0.9216 0.7804 0.9176",
    g: "0.0706 0.1176 0.6980 0.9176",
    b: "0.0706 0.1960 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "dusk",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt9 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 0.4157 0.9216 0.7804 0.9176",
    g: "0.0706 0.302 0.1176 0.6980 0.9176",
    b: "0.0706 1 0.1960 0.5412 0.9176",
    space: "sRGB",
  },
  {
    id: "crimson-parchment",
    source: "allnew",
    name: "blklight-bluesky-white-black-alt12 (#blklightBlueskyWhiteBlack)",
    matrix: GRAY_30,
    r: "0.1 0.92 0.75 0.88 0.9",
    g: "0.1 0.12 0.65 0.88 0.88",
    b: "0.1 0.19 0.55 0.75 0.75",
    space: "sRGB",
  },
  {
    id: "uv-sky-light",
    source: "allnew",
    name: "blklight-bluesky-white (#blklightBlueskyWhite)",
    matrix: GRAY_30,
    r: "0.4157 0.1569 0.9686",
    g: "0.302 0.6745 0.9686",
    b: "1 1 0.9686",
    space: "sRGB",
  },
  {
    id: "magenta-white",
    source: "allnew",
    name: "magenta-white-black (#magentaWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 1 0.9686",
    g: "0.0706 0.1608 0.9686",
    b: "0.0706 1 0.9686",
    space: "sRGB",
  },
  {
    id: "magenta-light",
    source: "allnew",
    name: "magenta-white (#magentaWhite)",
    matrix: GRAY_30,
    r: "1 0.9686",
    g: "0.1608 0.9686",
    b: "1 0.9686",
    space: "sRGB",
  },
  {
    id: "orange-white",
    source: "allnew",
    name: "orange-white-black (#orangeWhiteBlack)",
    matrix: GRAY_30,
    r: "0.0706 1 0.9686",
    g: "0.0706 0.427 0.9686",
    b: "0.0706 0 0.9686",
    space: "sRGB",
  },
  {
    id: "orange-light",
    source: "allnew",
    name: "orange-white (#orangeWhite)",
    matrix: GRAY_30,
    r: "1 0.9686",
    g: "0.427 0.9686",
    b: "0 0.9686",
    space: "sRGB",
  },
  {
    id: "blue-crimson-gold",
    source: "blklight-example",
    name: "blue-red-golden",
    matrix: GRAY_33,
    r: "0 0.92 0.97",
    g: "0.32 0.12 0.81",
    b: "0.62 0.2 0.05",
    space: "sRGB",
  },
  {
    id: "burn",
    source: "blklight-example",
    name: "burn",
    matrix: GRAY_33,
    r: "1 0 1 0.97 1",
    g: "1 0 0 0.81 1",
    b: "1 0 0.1 0.05 1",
    space: "sRGB",
  },
  {
    id: "neon-spectrum",
    source: "blklight-example",
    name: "cyberpunk-2023 (#cyberpunk-v)",
    matrix: GRAY_33,
    r: "0 0.28 0.01 0.97 1 1",
    g: "0 0.04 0.66 0.56 1 1",
    b: "0 1 0.96 1 0 1",
    space: "linearRGB",
  },
  {
    id: "neon",
    source: "blklight-example",
    name: "cyberpunk-2077 (#cyberpunk-ix)",
    matrix: GRAY_33,
    r: "0.28 0.01 0.97 1",
    g: "0.04 0.66 0.56 0.93",
    b: "1 0.96 1 0",
    space: "linearRGB",
  },
  {
    id: "red-black",
    source: "blklight-example",
    name: "dark-red",
    matrix: GRAY_33,
    r: "1 0 1",
    g: "0 0 1",
    b: "0 0 1",
    space: "sRGB",
  },
  {
    id: "prism",
    source: "blklight-example",
    name: "dunastone",
    matrix: GRAY_33,
    r: "0 1 1 0.98 0 1",
    g: "0.34 0 0.43 0.75 1 1",
    b: "0.78 0.64 0 0.18 0.88 1",
    space: "linearRGB",
  },
  {
    id: "ember",
    source: "blklight-example",
    name: "linear-burn",
    matrix: GRAY_33,
    r: "1 0 1 0.97 1",
    g: "1 0 0 0.81 1",
    b: "1 0 0.1 0.05 1",
    space: "linearRGB",
  },
  {
    id: "vintage-gold",
    source: "ultimate-ideas",
    name: "vintage-yellow",
    matrix: RED_AS_GRAY,
    r: "0.1234901 0.9098039",
    g: "0.1098039 0.7921568",
    b: "0.0156862 0.0627450",
    space: "sRGB",
  },
  {
    id: "violet-canary",
    source: "ultimate-ideas",
    name: "pale-bluish-canary",
    matrix: RED_AS_GRAY,
    r: "0.1647058 0.2901960 0.9764705",
    g: "0 0.9294117 1",
    b: "0.2901960 0.3529411 0.5882352",
    space: "sRGB",
  },
  {
    id: "violet-teal",
    source: "ultimate-ideas",
    name: "trendy-blue",
    matrix: RED_AS_GRAY,
    r: "0.2705882 0.1333333",
    g: "0.0784313 0.8156862",
    b: "0.8588235 0.7803921",
    space: "sRGB",
  },
  {
    id: "magenta-amber",
    source: "ultimate-ideas",
    name: "duotone_peachypink",
    matrix: RED_AS_GRAY,
    r: "0.7411764706 0.9882352941",
    g: "0.0431372549 0.7333333333",
    b: "0.568627451 0.05098039216",
    space: "sRGB",
  },
  {
    id: "pink-ice",
    source: "ultimate-ideas",
    name: "duotone_pink_blue",
    matrix: RED_AS_GRAY,
    r: "0.78 0.53",
    g: "0.09 0.98",
    b: "0.44 0.99",
    space: "sRGB",
  },
];

/** Presets an author can pick; the other duo-* stay for the feed's automatic duotone. */
export const COVER_FILTERS = [
  "duo-sepia",
  "duo-carmim",
  "duo-magenta",
  "ink-gold",
  "old-gold",
  "gold-negative",
  "crimson-cream",
  "crimson-gold",
  "crimson-parchment",
  "crimson-light",
  "red-black",
  "uv-gold",
  "uv-gold-warm",
  "dusk",
  "uv-sky",
  "uv-sky-light",
  "magenta-white",
  "magenta-light",
  "orange-white",
  "orange-light",
  "blue-crimson-gold",
  "burn",
  "ember",
  "neon",
  "neon-spectrum",
  "prism",
  "teal-orange",
  "night",
  "riso",
  "vintage-gold",
  "violet-canary",
  "violet-teal",
  "pink-ice",
  "magenta-amber",
] as const;

export type CoverFilterId = (typeof COVER_FILTERS)[number];

export const filterUrl = (id: string) => `url(#if-${id})`;

export type CoverFilter = "none" | "grayscale" | "sepia" | CoverFilterId;

const OFFERED = new Set<string>([
  "none",
  "grayscale",
  "sepia",
  ...COVER_FILTERS,
]);

export const isCoverFilter = (value: unknown): value is CoverFilter =>
  typeof value === "string" && OFFERED.has(value);

export function coverFilterValue(filter: string): string {
  if (filter === "grayscale") return "grayscale(100%)";
  if (filter === "sepia") return "sepia(100%)";
  return filter !== "none" && OFFERED.has(filter) ? filterUrl(filter) : "none";
}

/** The author's cover filter on a card; the card's own duotone when there is none. */
export function cardFilter(
  coverSettings: Record<string, unknown> | null | undefined,
  fallbackId: string,
): string {
  const filter = coverSettings?.filter;
  return isCoverFilter(filter) && filter !== "none"
    ? coverFilterValue(filter)
    : filterUrl(fallbackId);
}
