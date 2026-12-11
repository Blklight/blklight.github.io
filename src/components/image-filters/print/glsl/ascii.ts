import { texture } from "./texture";

export const ascii = texture(
  "ascii",
  `
// ASCII: glyphs over the image itself. The (filtered) image stays visible
// underneath, dimmed; light glyphs on top, denser where brighter, with the
// edges of the form traced in | - / and backslash by the gradient direction.
vec2 cellSize = vec2(6.0, 10.0);
vec2 cell = floor(p / cellSize);
vec2 centre = (cell + 0.5) * cellSize;
vec2 local = fract(p / cellSize);
float Lc = smoothstep(0.08, 0.85, tone(centre, lod + 1.5));
float gx = tone(centre + vec2(cellSize.x, 0.0), lod + 2.0) - tone(centre - vec2(cellSize.x, 0.0), lod + 2.0);
float gy = tone(centre + vec2(0.0, cellSize.y), lod + 2.0) - tone(centre - vec2(0.0, cellSize.y), lod + 2.0);
float mag = length(vec2(gx, gy));
float density = u_glyphCount - 4.0;
float index = floor(pow(Lc, 0.8) * 0.85 * (density - 1.0) + 0.5);
if (mag > 0.3 && Lc > 0.12) {
  float a = mod(atan(gy, gx) + 3.1416, 3.1416);
  // gradient across the edge -> glyph along it
  index = density + (a < 0.39 || a > 2.75 ? 0.0 : a < 1.18 ? 2.0 : a < 1.96 ? 1.0 : 3.0);
}
vec2 g = vec2((index + local.x) / u_glyphCount, local.y);
float cover = smoothstep(0.12, 0.55, texture(u_glyphs, g).r);
vec3 under = u_original == 1 ? textureLod(u_img, uvAt(p), lod).rgb : ramp(L);
vec3 ground = under * 0.55;
vec3 cellColour = u_original == 1 ? textureLod(u_img, uvAt(centre), lod + 1.5).rgb : ramp(Lc);
// Glyphs keep the cell's own hue, lifted and a touch more saturated,
// instead of washing out toward white.
vec3 lifted = cellColour * 1.25 + 0.06;
vec3 ink = min(mix(vec3(dot(lifted, LW)), lifted, 1.25), vec3(1.0));
o = vec4(mix(ground, ink, cover), 1.0);
return;
`,
);
