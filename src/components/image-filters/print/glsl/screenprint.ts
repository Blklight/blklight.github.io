import { texture } from "./texture";

export const screenprint = texture(
  "screenprint",
  `
// Screenprint: flat stencil layers (dark and mid) with rough edges, the
// mid plate pulled a little off register, a faint mottle in the ink.
float edge = (vnoise(p * 0.35) - 0.5) * 0.05;
float Ls = clamp(L + (L - Lb) * 0.4 + edge, 0.0, 1.0);
float Lm = tone(p + vec2(1.5, -1.0), lod + 0.5) + edge;
float dark = smoothstep(0.35, 0.31, Ls);
float mid = smoothstep(0.68, 0.64, Lm);
float mottle = (vnoise(p * 0.08) - 0.5) * 0.08;
t = clamp(mix(mix(1.0, 0.5 + mottle, mid), mottle * 0.5, dark), 0.0, 1.0);
`,
);
