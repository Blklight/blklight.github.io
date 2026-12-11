import { texture } from "./texture";

export const riso = texture(
  "riso",
  `
// Risograph: stencil grain plus a second plate printed off register.
// Grain is clumped (noise at two scales), not per-pixel static.
float g = vnoise(p * 0.9) * 0.55 + vnoise(p * 0.23 + 7.1) * 0.3 + hash(floor(p)) * 0.15;
float Lr = smoothstep(0.1, 0.9, L);
float ink = smoothstep(g - 0.06, g + 0.06, pow(1.0 - Lr, 1.2) * 1.05);
float L2 = smoothstep(0.1, 0.9, tone(p + vec2(-2.5, 1.5), lod + 1.0));
float g2 = vnoise(p * 0.9 + 31.7) * 0.6 + vnoise(p * 0.21) * 0.4;
float ink2 = smoothstep(g2 - 0.06, g2 + 0.06, pow(1.0 - L2, 1.4) * 0.95);
t = mix(mix(1.0, 0.55, ink2), 0.0, ink);
`,
);
