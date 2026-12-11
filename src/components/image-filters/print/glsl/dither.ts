import { texture } from "./texture";

export const dither = texture(
  "dither",
  `
// Ordered dither: Bayer 8x8 on 2px cells, four levels of the ramp; the
// tone is read crisp at each cell and sharpened so detail survives.
vec2 cell = floor(p / 2.0);
vec2 cp = (cell + 0.5) * 2.0;
float Lc = tone(cp, lod);
Lc = clamp(Lc + (Lc - tone(cp, lod + 2.5)) * 0.8, 0.0, 1.0);
t = min(floor(Lc * 3.0 + bayer8(cell)) / 3.0, 1.0);
`,
  `
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }
`,
);
