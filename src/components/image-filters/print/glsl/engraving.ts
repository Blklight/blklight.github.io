import { texture } from "./texture";

export const engraving = texture(
  "engraving",
  `
// Engraving: fine lines of one width, waved and lifted by the form; the
// line takes the tone (darker where the image is dark), paper between.
float period = 4.0;
float wave = sin(p.x * 0.017 + sin(p.y * 0.009) * 1.8) * 6.0
           + sin(p.x * 0.051 + p.y * 0.017) * 1.6;
float y = p.y + wave + (Lb - 0.5) * period * 6.0;
float ink = stripe(y / period, 0.3) * smoothstep(0.98, 0.88, L);
float y2 = dot(p, vec2(0.5, 0.866)) + wave * 0.4;
float cross = stripe(y2 / period, 0.24) * smoothstep(0.45, 0.28, L);
float shade = smoothstep(0.08, 0.92, L) * 0.6;
t = mix(mix(1.0, shade, ink), shade * 0.6, cross);
`,
);
