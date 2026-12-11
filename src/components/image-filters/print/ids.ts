/** Texture ids, apart from the GLSL so settings and pickers stay light. */
export const PRINT_TEXTURES = [
  "engraving",
  "woodcut",
  "halftone",
  "riso",
  "dither",
  "anaglyph-soft",
  "anaglyph-glitch",
  "screenprint",
  "watercolor",
  "vhs",
  "ascii",
] as const;
export type PrintTexture = (typeof PRINT_TEXTURES)[number];

export const isPrintTexture = (value: unknown): value is PrintTexture =>
  PRINT_TEXTURES.includes(value as PrintTexture);

/** How a cover filter inks the print: a preset is the ink, "none" keeps the
 * image's colours, grayscale is black on paper, sepia the sepia duotone. */
export function printInk(filter: string | null | undefined) {
  if (!filter || filter === "none") return { ink: null, original: true };
  if (filter === "grayscale") return { ink: null, original: false };
  if (filter === "sepia") return { ink: "duo-sepia", original: false };
  return { ink: filter, original: false };
}
