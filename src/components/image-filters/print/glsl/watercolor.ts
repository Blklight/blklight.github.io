import { texture } from "./texture";

export const watercolor = texture(
  "watercolor",
  `
// Watercolour: Kuwahara washes (edges kept, nothing moves), colour that
// bleeds past the drawing while the light stays put, wet edges where the
// washes meet, pigment granulating in the darks, cold-press paper tooth.
vec3 k = kuwahara(p, lod + 0.5, 5.0);
float Lk = clamp((dot(k, LW) - 0.5) * 1.2 + 0.52, 0.0, 1.0);
vec3 soft = textureLod(u_img, uvAt(p), lod + 3.0).rgb;
vec3 colour = dot(k, LW) + mix(k - dot(k, LW), soft - dot(soft, LW), 0.55);
vec3 paperW = u_original == 1 ? vec3(0.97, 0.95, 0.91) : u_stops[u_count - 1];
vec3 pigment = u_original == 1 ? colour : ramp(Lk);
float wet = clamp(abs(Lk - tone(p, lod + 2.5)) * 3.5, 0.0, 1.0);
float h = vnoise(p * 0.35) * 0.6 + vnoise(p * 1.1 + 3.0) * 0.4;
float relief = clamp(0.5 + (dFdx(h) - dFdy(h)) * 6.0, 0.0, 1.0);
float density = 0.88 + (vnoise(p * 0.018 + u_seed) - 0.5) * 0.3;
float amount = clamp((1.0 - Lk) * 1.2 * density, 0.0, 1.0);
vec3 c = mix(paperW, pigment, 0.3 + amount * 0.7);
c *= 1.0 - wet * 0.22;
c *= 1.0 - (1.0 - h) * 0.12 * amount;
c *= 0.94 + relief * 0.1;
o = vec4(c, 1.0);
return;
`,
  `
// Kuwahara: mean of the calmest of four quadrants; flattens into washes but
// keeps edges, so nothing moves.
vec3 kuwahara(vec2 p, float lod, float r) {
  vec3 m0 = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0), m3 = vec3(0.0);
  vec3 s0 = vec3(0.0), s1 = vec3(0.0), s2 = vec3(0.0), s3 = vec3(0.0);
  for (int j = 0; j <= 3; j++) {
    for (int i = 0; i <= 3; i++) {
      vec2 o = vec2(float(i), float(j)) * (r / 3.0);
      vec3 a = textureLod(u_img, uvAt(p - o), lod).rgb;
      vec3 b = textureLod(u_img, uvAt(p + vec2(o.x, -o.y)), lod).rgb;
      vec3 c = textureLod(u_img, uvAt(p + vec2(-o.x, o.y)), lod).rgb;
      vec3 d = textureLod(u_img, uvAt(p + o), lod).rgb;
      m0 += a; s0 += a * a; m1 += b; s1 += b * b;
      m2 += c; s2 += c * c; m3 += d; s3 += d * d;
    }
  }
  m0 /= 16.0; m1 /= 16.0; m2 /= 16.0; m3 /= 16.0;
  vec3 v0 = abs(s0 / 16.0 - m0 * m0), v1 = abs(s1 / 16.0 - m1 * m1);
  vec3 v2 = abs(s2 / 16.0 - m2 * m2), v3 = abs(s3 / 16.0 - m3 * m3);
  float e0 = v0.r + v0.g + v0.b, e1 = v1.r + v1.g + v1.b;
  float e2 = v2.r + v2.g + v2.b, e3 = v3.r + v3.g + v3.b;
  vec3 best = m0; float lo = e0;
  if (e1 < lo) { lo = e1; best = m1; }
  if (e2 < lo) { lo = e2; best = m2; }
  if (e3 < lo) { best = m3; }
  return best;
}
`,
);
