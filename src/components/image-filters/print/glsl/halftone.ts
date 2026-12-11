import { texture } from "./texture";

export const halftone = texture(
  "halftone",
  `
// Halftone: a screen tilted 22.5° (at 45° a square grid reads as level).
// The cosine screen grows ink dots in the light, meets as a checkerboard at
// mid-grey and leaves paper dots in the dark, like a real AM screen; the
// tone is read per pixel (slightly sharpened) so edges stay crisp.
float s = 5.5;
mat2 r = mat2(0.9239, -0.3827, 0.3827, 0.9239);
vec2 q = r * p / s * 6.2832;
float screen = 0.5 + 0.25 * (cos(q.x) + cos(q.y));
float Ls = clamp(L + (L - tone(p, lod + 2.0)) * 0.6, 0.0, 1.0);
float aa = fwidth(screen) * 0.9;
t = 1.0 - smoothstep(Ls - aa, Ls + aa, screen);
`,
);
