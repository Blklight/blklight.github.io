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
import { PRINT_TEXTURES, type PrintTexture } from "./ids";

/** Adding a texture: its id in ./ids, a file in ./glsl and one entry here. */
const TEXTURES: Record<PrintTexture, { glsl: string; helpers: string }> = {
  engraving,
  woodcut,
  halftone,
  riso,
  dither,
  "anaglyph-soft": anaglyphSoft,
  "anaglyph-glitch": anaglyphGlitch,
  screenprint,
  watercolor,
  vhs,
  ascii,
};
const ORDERED = PRINT_TEXTURES.map((id) => TEXTURES[id]);

export const FRAG = [
  HEAD,
  ...new Set(ORDERED.map((item) => item.helpers)),
  MAIN_START,
  ORDERED.map(
    (item, i) => `  ${i ? "else " : ""}if (u_style == ${i}) {${item.glsl}}`,
  ).join("\n"),
  MAIN_END,
].join("\n");
