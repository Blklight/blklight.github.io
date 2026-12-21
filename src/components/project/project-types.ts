/** The inks a plate's band can be printed in: the platform's type colors, plus ink and paper. */
export const PLATE_TONES = [
  "tinta",
  "papel",
  "amarelo",
  "laranja",
  "magenta",
  "violeta",
  "azul",
] as const;
export type PlateTone = (typeof PLATE_TONES)[number];

/** A plate's title band. Kept as these choices, never as markup. */
export interface PlateBand {
  title: string;
  tone: PlateTone;
  /** Printed under a veil, so the title still reads. */
  imageUrl?: string | null;
  align: "left" | "center";
  size: "low" | "high";
  /** Grain over the band and the plate's body; off for a flat print. Unset reads as on. */
  texture?: boolean;
}

export const PROJECT_STATUSES = ["inProgress", "done", "paused"] as const;

/** The project's fact sheet, beside its title. Every field is optional. */
export interface ProjectSheet {
  role?: string;
  year?: string;
  client?: string;
  tools?: string[];
  status?: (typeof PROJECT_STATUSES)[number];
  links?: { label: string; url: string }[];
}

export interface PlateImage {
  src: string;
  alt: string;
  caption?: string;
  /** The address shown in a browser frame. */
  url?: string;
}

/** A device drawn around screenshots, or none. */
export const PLATE_FRAMES = ["none", "browser", "iphone", "android"] as const;
export type PlateFrame = (typeof PLATE_FRAMES)[number];
