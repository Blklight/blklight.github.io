export const HEAD = `#version 300 es
precision highp float;
uniform sampler2D u_img;
uniform vec2 u_size;
uniform float u_scale;
uniform vec4 u_crop;
uniform int u_style;
uniform vec3 u_stops[8];
uniform int u_count;
uniform int u_original;
uniform int u_overlay;
uniform float u_seed;
uniform sampler2D u_glyphs;
uniform float u_glyphCount;
out vec4 o;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// p: CSS px from the top-left of the output.
vec2 uvAt(vec2 p) { return u_crop.xy + (p * u_scale / u_size) * u_crop.zw; }
float tone(vec2 p, float lod) {
  vec3 c = textureLod(u_img, uvAt(p), lod).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return clamp((l - 0.5) * 1.25 + 0.52, 0.0, 1.0);
}
float baseLod() {
  vec2 texel = vec2(textureSize(u_img, 0)) * u_crop.zw / u_size;
  return max(0.0, log2(max(texel.x, texel.y)));
}
// Antialiased stripe centred on integer values of coord; w = half-width in periods.
float stripe(float coord, float w) {
  float d = abs(fract(coord + 0.5) - 0.5);
  float aa = fwidth(coord) * 0.8;
  return (1.0 - smoothstep(w - aa, w + aa, d)) * smoothstep(0.0, aa, w);
}
const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * float(u_count - 1);
  int i = int(floor(t));
  int j = min(i + 1, u_count - 1);
  return mix(u_stops[i], u_stops[j], fract(t));
}
`;

export const MAIN_START = `void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y) / u_scale;
  float lod = baseLod();
  float L = tone(p, lod);
  float Lb = tone(p, lod + 4.0);
  float t = 1.0;
`;

export const MAIN_END = `  // Colour: the ink ramp paints the texture (default); with u_original the
  // image's own colours do; with u_overlay the filtered image stays whole
  // underneath and the texture is printed over it in neutral ink.
  vec3 src = textureLod(u_img, uvAt(p), lod).rgb;
  vec3 paper = vec3(0.96, 0.94, 0.9);
  vec3 base = u_original == 1 ? src : ramp(L);
  vec3 c = u_overlay == 1
    // Gaps between the marks lift toward paper, so the double layer keeps contrast.
    ? mix(mix(base, u_original == 1 ? paper : u_stops[u_count - 1], 0.35 * t),
          u_original == 1 ? vec3(0.07) : u_stops[0] * 0.55, (1.0 - t) * 0.85)
    : (u_original == 1 ? mix(src, paper, t) : ramp(t));
  c *= 1.0 - 0.05 * hash(floor(p * u_scale));
  o = vec4(c, 1.0);
}`;
