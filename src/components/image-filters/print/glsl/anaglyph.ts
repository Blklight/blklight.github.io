import { texture } from "./texture";

const helpers = `
// Anaglyph: red and cyan plates pulled apart (more in the dark, read as
// nearer), printed over each other on the paper. Soft: plates close, no
// glitch; broken: slipping rows and blocks, plates far apart, scanlines.
vec3 anaglyph(vec2 p, float lod, float Lb, bool broken) {
  float band = floor(p.y / (broken ? 4.0 : 7.0)) + u_seed;
  float rows = broken ? 0.82 : 0.94;
  float glitch = !broken ? 0.0
    : step(rows, hash(vec2(band, 3.1))) * (hash(vec2(band, 9.7)) - 0.5) * 60.0;
  if (broken) {
    vec2 block = floor(p / vec2(70.0, 18.0)) + u_seed;
    glitch += step(0.93, hash(block + 5.3)) * (hash(block + 1.9) - 0.5) * 40.0;
  }
  float off = broken ? 5.0 + (1.0 - Lb) * 6.0 : 1.2 + (1.0 - Lb) * 1.8;
  vec2 q = p + vec2(glitch, 0.0);
  vec2 lift = broken ? vec2(0.0, 1.5) : vec2(0.0);
  float lr = tone(q + vec2(off, 0.0) + lift, lod);
  float lc = tone(q - vec2(off, 0.0) - lift, lod);
  vec3 paper = u_original == 1 ? vec3(0.96, 0.94, 0.9) : u_stops[u_count - 1];
  vec3 red = vec3(0.95, 0.22, 0.26);
  vec3 cyan = vec3(0.0, 0.69, 0.82);
  vec3 c = paper * mix(vec3(1.0), red, 1.0 - lr) * mix(vec3(1.0), cyan, 1.0 - lc);
  c *= 1.0 - (broken ? 0.1 : 0.0) * step(0.5, fract(p.y / 3.0));
  return c * (1.0 - 0.05 * hash(floor(p * u_scale)));
}
`;

export const anaglyphSoft = texture(
  "anaglyph-soft",
  "o = vec4(anaglyph(p, lod, Lb, false), 1.0); return;",
  helpers,
);

export const anaglyphGlitch = texture(
  "anaglyph-glitch",
  "o = vec4(anaglyph(p, lod, Lb, true), 1.0); return;",
  helpers,
);
