import { anaglyphGlitch, anaglyphSoft } from "./glsl/anaglyph";
import { ascii } from "./glsl/ascii";
import { HEAD, MAIN_END, MAIN_START } from "./glsl/common";
import { dither } from "./glsl/dither";
import { engraving } from "./glsl/engraving";
import { halftone } from "./glsl/halftone";
import { riso } from "./glsl/riso";
import { screenprint } from "./glsl/screenprint";
import { vhs } from "./glsl/vhs";
import { watercolor } from "./glsl/watercolor";
import { woodcut } from "./glsl/woodcut";

/** Adding a texture: a file in ./glsl and one entry here. */
const TEXTURES = [
  engraving,
  woodcut,
  halftone,
  riso,
  dither,
  anaglyphSoft,
  anaglyphGlitch,
  screenprint,
  watercolor,
  vhs,
  ascii,
] as const;

export type PrintTexture = (typeof TEXTURES)[number]["id"];
export const PRINT_TEXTURES: PrintTexture[] = TEXTURES.map((item) => item.id);

export const FRAG = [
  HEAD,
  ...new Set(TEXTURES.map((item) => item.helpers)),
  MAIN_START,
  TEXTURES.map(
    (item, i) => `  ${i ? "else " : ""}if (u_style == ${i}) {${item.glsl}}`,
  ).join("\n"),
  MAIN_END,
].join("\n");
