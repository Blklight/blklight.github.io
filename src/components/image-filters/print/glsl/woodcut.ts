import { texture } from "./texture";

export const woodcut = texture(
  "woodcut",
  `
// Woodcut (relief print): bold black shapes, light carved out. Shadows and
// mid-tones are black cut by white gouges on a diagonal, wider and more
// broken toward the light; highlights are bare paper; edges of the form get
// a black contour. Coarse and irregular, unlike engraving's fine rows.
float edge = clamp((Lb - L) * 4.0, 0.0, 1.0);
float Lq = smoothstep(0.08, 0.92, L);
float wob = (vnoise(p * 0.04) - 0.5) * 5.0;
float g = (dot(p, vec2(0.5, 0.866)) + wob) / 6.0;
float width = clamp((Lq - 0.18) / 0.6, 0.0, 1.0) * 0.5;
width *= 0.75 + vnoise(vec2(g * 3.0, dot(p, vec2(-0.866, 0.5)) * 0.05)) * 0.5;
float cut = stripe(g, width);
float ink = (1.0 - cut) * smoothstep(0.84, 0.74, Lq);
ink = max(ink, smoothstep(0.25, 0.6, edge));
t = 1.0 - ink;
`,
);
