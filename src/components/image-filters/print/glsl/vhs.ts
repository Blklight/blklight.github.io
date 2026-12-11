import { texture } from "./texture";

export const vhs = texture(
  "vhs",
  `
// VHS: soft luma, colour smeared to the right, rows that jitter, one
// tracking band with snow, tape dropouts, scanlines, washed-out colour.
float row = floor(p.y / 2.0);
float jitter = (hash(vec2(row, u_seed)) - 0.5) * 1.2;
float bandY = fract(u_seed * 0.137 + 0.3) * u_size.y / u_scale;
float inBand = smoothstep(18.0, 0.0, abs(p.y - bandY));
jitter += inBand * (hash(vec2(row, 3.0)) - 0.5) * 18.0;
vec2 q = p + vec2(jitter, 0.0);
vec3 luma = textureLod(u_img, uvAt(q), lod + 0.8).rgb;
vec3 ch = vec3(0.0);
for (int i = 0; i < 6; i++)
  ch += textureLod(u_img, uvAt(q + vec2(float(i) * 2.0 + 2.0, 0.0)), lod + 1.5).rgb;
ch /= 6.0;
float y = dot(luma, LW);
vec3 chroma = ch - dot(ch, LW);
vec3 v = u_original == 1
  ? y + chroma * 1.1
  : ramp(clamp((y - 0.5) * 1.2 + 0.52, 0.0, 1.0)) + chroma * 0.4;
if (u_original == 1) v.r = mix(v.r, textureLod(u_img, uvAt(q + vec2(-2.5, 0.0)), lod + 1.0).r, 0.5);
v *= 1.0 - 0.12 * step(0.5, fract(p.y / 2.0));
float streakLen = 20.0 + hash(vec2(row, u_seed + 1.0)) * 60.0;
float seg = floor((p.x + hash(vec2(row, u_seed)) * 200.0) / streakLen);
v += step(0.985, hash(vec2(seg, row) + u_seed)) * step(0.6, hash(vec2(row, 7.0))) * 0.45;
v += inBand * hash(floor(p * vec2(0.5, 1.0))) * 0.4;
v = mix(v, vec3(dot(v, LW)), 0.12) * 0.96 + 0.025;
o = vec4(clamp(v, 0.0, 1.0), 1.0);
return;
`,
);
