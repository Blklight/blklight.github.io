/**
 * Print textures rendered by ONE shared WebGL2 context for the whole page.
 * Each image is drawn once per (texture, ink, size) into an ImageBitmap that a
 * plain 2D/bitmaprenderer canvas shows; nothing re-runs on hover or scroll.
 * Browsers cap live WebGL contexts (~16), so a context per card is not an
 * option. Ink colors come from the cover filter presets (gradient map stops).
 */
import { IMAGE_FILTERS } from "./presets";

export const PRINT_TEXTURES = [
  "engraving",
  "woodcut",
  "hatch",
  "halftone",
  "riso",
  "dither",
  "anaglyph",
  "anaglyph-soft",
  "anaglyph-glitch",
  "screenprint",
  "watercolor",
] as const;
export type PrintTexture = (typeof PRINT_TEXTURES)[number];

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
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
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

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
vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * float(u_count - 1);
  int i = int(floor(t));
  int j = min(i + 1, u_count - 1);
  return mix(u_stops[i], u_stops[j], fract(t));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y) / u_scale;
  float lod = baseLod();
  float L = tone(p, lod);
  float Lb = tone(p, lod + 4.0);
  float t = 1.0;

  if (u_style == 0) {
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
  } else if (u_style == 1) {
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
  } else if (u_style == 2) {
    // Pen hatching: up to four constant-width layers as the tone darkens.
    // Lines wobble a little, like a hand-held pen; widths grow with the dark.
    float period = 4.5, ink = 0.0;
    float Lh = smoothstep(0.08, 0.92, L);
    float j = (vnoise(p * 0.05) - 0.5) * 1.6;
    float d1 = clamp((0.88 - Lh) / 0.88, 0.0, 1.0);
    float d2 = clamp((0.6 - Lh) / 0.6, 0.0, 1.0);
    float d3 = clamp((0.32 - Lh) / 0.32, 0.0, 1.0);
    ink = max(ink, stripe((dot(p, vec2(0.707, 0.707)) + j) / period, 0.08 + 0.2 * d1) * step(0.001, d1));
    ink = max(ink, stripe((dot(p, vec2(-0.707, 0.707)) - j) / period + 0.5, 0.08 + 0.2 * d2) * step(0.001, d2));
    ink = max(ink, stripe((p.y + j) / period + 0.25, 0.08 + 0.25 * d3) * step(0.001, d3));
    t = 1.0 - ink;
  } else if (u_style == 3) {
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
  } else if (u_style == 4) {
    // Risograph: stencil grain plus a second plate printed off register.
    // Grain is clumped (noise at two scales), not per-pixel static.
    float g = vnoise(p * 0.9) * 0.55 + vnoise(p * 0.23 + 7.1) * 0.3 + hash(floor(p)) * 0.15;
    float Lr = smoothstep(0.1, 0.9, L);
    float ink = smoothstep(g - 0.06, g + 0.06, pow(1.0 - Lr, 1.2) * 1.05);
    float L2 = smoothstep(0.1, 0.9, tone(p + vec2(-2.5, 1.5), lod + 1.0));
    float g2 = vnoise(p * 0.9 + 31.7) * 0.6 + vnoise(p * 0.21) * 0.4;
    float ink2 = smoothstep(g2 - 0.06, g2 + 0.06, pow(1.0 - L2, 1.4) * 0.95);
    t = mix(mix(1.0, 0.55, ink2), 0.0, ink);
  } else if (u_style >= 6 && u_style <= 8) {
    // Anaglyph: red and cyan plates pulled apart (more in the dark, read as
    // nearer), printed over each other on the paper. 6: as is, a few rows slip;
    // 7: soft, plates close, no glitch; 8: broken signal, slipping rows and
    // blocks, plates far apart, heavy scanlines.
    bool soft = u_style == 7;
    bool broken = u_style == 8;
    float band = floor(p.y / (broken ? 4.0 : 7.0)) + u_seed;
    float rows = broken ? 0.82 : 0.94;
    float glitch = soft ? 0.0
      : step(rows, hash(vec2(band, 3.1))) * (hash(vec2(band, 9.7)) - 0.5) * (broken ? 60.0 : 36.0);
    if (broken) {
      vec2 block = floor(p / vec2(70.0, 18.0)) + u_seed;
      glitch += step(0.93, hash(block + 5.3)) * (hash(block + 1.9) - 0.5) * 40.0;
    }
    float off = soft ? 1.2 + (1.0 - Lb) * 1.8 : (broken ? 5.0 + (1.0 - Lb) * 6.0 : 3.0 + (1.0 - Lb) * 4.0);
    vec2 q = p + vec2(glitch, 0.0);
    vec2 lift = broken ? vec2(0.0, 1.5) : vec2(0.0);
    float lr = tone(q + vec2(off, 0.0) + lift, lod);
    float lc = tone(q - vec2(off, 0.0) - lift, lod);
    vec3 paper = u_original == 1 ? vec3(0.96, 0.94, 0.9) : u_stops[u_count - 1];
    vec3 red = vec3(0.95, 0.22, 0.26);
    vec3 cyan = vec3(0.0, 0.69, 0.82);
    vec3 c = paper * mix(vec3(1.0), red, 1.0 - lr) * mix(vec3(1.0), cyan, 1.0 - lc);
    float lines = soft ? 0.0 : (broken ? 0.1 : 0.06);
    c *= 1.0 - lines * step(0.5, fract(p.y / 3.0));
    o = vec4(c * (1.0 - 0.05 * hash(floor(p * u_scale))), 1.0);
    return;
  } else if (u_style == 9) {
    // Screenprint: flat stencil layers (dark and mid) with rough edges, the
    // mid plate pulled a little off register, a faint mottle in the ink.
    float edge = (vnoise(p * 0.35) - 0.5) * 0.05;
    float Ls = clamp(L + (L - Lb) * 0.4 + edge, 0.0, 1.0);
    float Lm = tone(p + vec2(1.5, -1.0), lod + 0.5) + edge;
    float dark = smoothstep(0.35, 0.31, Ls);
    float mid = smoothstep(0.68, 0.64, Lm);
    float mottle = (vnoise(p * 0.08) - 0.5) * 0.08;
    t = clamp(mix(mix(1.0, 0.5 + mottle, mid), mottle * 0.5, dark), 0.0, 1.0);
  } else if (u_style == 10) {
    // Watercolour: the drawing never moves (no warp, so faces stay faces).
    // Soft colour washes from a blurred copy, a little of the sharp image for
    // the features, darker pigment where one wash meets the next, uneven
    // pigment density (blooms), white paper in the lights, granulated paper.
    vec3 sharp = textureLod(u_img, uvAt(p), lod + 0.5).rgb;
    vec3 soft = textureLod(u_img, uvAt(p), lod + 2.5).rgb;
    float Lw = tone(p, lod + 2.5);
    float steps = Lw * 4.0 + (vnoise(p * 0.03) - 0.5) * 0.6;
    float wash = floor(steps) / 4.0;
    float pool = 1.0 - smoothstep(0.0, fwidth(steps) * 2.5 + 0.04, fract(steps));
    float density = 0.85 + (vnoise(p * 0.018 + u_seed) - 0.5) * 0.35;
    float grain = 1.0 - (vnoise(p * 0.6) * 0.6 + hash(floor(p)) * 0.4) * 0.1;
    vec3 paperW = u_original == 1 ? vec3(0.97, 0.95, 0.91) : u_stops[u_count - 1];
    vec3 colour = u_original == 1 ? mix(soft, sharp, 0.35)
      : ramp(mix(Lw, tone(p, lod + 0.5), 0.35));
    float amount = clamp((1.0 - mix(Lw, wash, 0.5)) * 1.25 * density, 0.0, 1.0);
    vec3 c = mix(paperW, colour, 0.35 + amount * 0.65);
    c *= (1.0 - pool * 0.18 * (1.0 - Lw)) * grain;
    o = vec4(c, 1.0);
    return;
  } else {
    // Ordered dither: Bayer 8x8 on 2px cells, four levels of the ramp; the
    // tone is read crisp at each cell and sharpened so detail survives.
    vec2 cell = floor(p / 2.0);
    vec2 cp = (cell + 0.5) * 2.0;
    float Lc = tone(cp, lod);
    Lc = clamp(Lc + (Lc - tone(cp, lod + 2.5)) * 0.8, 0.0, 1.0);
    t = min(floor(Lc * 3.0 + bayer8(cell)) / 3.0, 1.0);
  }

  // Colour: the ink ramp paints the texture (default); with u_original the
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

type Engine = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  uniforms: Record<string, WebGLUniformLocation | null>;
  textures: Map<string, { tex: WebGLTexture; w: number; h: number }>;
};

let engine: Engine | null | undefined;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type) as WebGLShader;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
  return shader;
}

function getEngine(): Engine | null {
  if (engine !== undefined && !engine?.gl.isContextLost()) return engine;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) {
    engine = null;
    return null;
  }
  const program = gl.createProgram() as WebGLProgram;
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL call, not a React hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(
    [
      "u_size",
      "u_scale",
      "u_crop",
      "u_style",
      "u_stops",
      "u_count",
      "u_original",
      "u_overlay",
      "u_seed",
    ].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  engine = { gl, canvas, uniforms, textures: new Map() };
  return engine;
}

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    images.set(src, pending);
  }
  return pending;
}

function textureFor(e: Engine, src: string, img: HTMLImageElement) {
  const cached = e.textures.get(src);
  if (cached) return cached;
  const { gl } = e;
  const tex = gl.createTexture() as WebGLTexture;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const entry = { tex, w: img.naturalWidth, h: img.naturalHeight };
  // shortcut: keeps the last 12 images on the GPU; raise if a page shows more covers.
  if (e.textures.size >= 12) {
    const [oldest] = e.textures.keys();
    gl.deleteTexture(e.textures.get(oldest)?.tex ?? null);
    e.textures.delete(oldest);
  }
  e.textures.set(src, entry);
  return entry;
}

/** Gradient-map stops of a cover filter preset; black to paper when none. */
export function inkStops(ink: string | null | undefined): number[][] {
  const filter = IMAGE_FILTERS.find((item) => item.id === ink);
  if (!filter)
    return [
      [0.08, 0.08, 0.08],
      [0.96, 0.94, 0.9],
    ];
  const [r, g, b] = [filter.r, filter.g, filter.b].map((table) =>
    table.trim().split(/\s+/).map(Number),
  );
  return r.map((_, i) => [r[i], g[i] ?? r[i], b[i] ?? r[i]]);
}

// Glitch rows and watercolour blooms differ per image, not one fixed pattern.
const seedOf = (src: string) => {
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) | 0;
  return (h >>> 0) % 997;
};

let queue: Promise<unknown> = Promise.resolve();

/**
 * Renders `src` with a print texture at width x height CSS px (object-fit:
 * cover, focal point fx/fy in 0..1). Resolves to null when WebGL2 is missing
 * or the image host does not allow CORS; callers keep the plain image then.
 */
export function renderPrint(opts: {
  src: string;
  texture: PrintTexture;
  /** Cover filter preset id; `null` is black on paper. */
  ink?: string | null;
  /** Use the image's own colours instead of the ink. */
  original?: boolean;
  /** Keep the (filtered) image whole and print the texture over it in ink. */
  overlay?: boolean;
  width: number;
  height: number;
  dpr?: number;
  fx?: number;
  fy?: number;
}): Promise<ImageBitmap | null> {
  const job = queue.then(async () => {
    const e = getEngine();
    if (!e) return null;
    const img = await loadImage(opts.src);
    const dpr = Math.min(opts.dpr ?? window.devicePixelRatio ?? 1, 2);
    const W = Math.max(1, Math.round(opts.width * dpr));
    const H = Math.max(1, Math.round(opts.height * dpr));
    const { gl, canvas, uniforms: u } = e;
    const { tex, w, h } = textureFor(e, opts.src, img);
    const boxRatio = W / H;
    const imgRatio = w / h;
    const sx = imgRatio > boxRatio ? boxRatio / imgRatio : 1;
    const sy = imgRatio > boxRatio ? 1 : imgRatio / boxRatio;
    const fx = opts.fx ?? 0.5;
    const fy = opts.fy ?? 0.5;
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform2f(u.u_size, W, H);
    gl.uniform1f(u.u_scale, dpr);
    gl.uniform4f(u.u_crop, (1 - sx) * fx, (1 - sy) * fy, sx, sy);
    gl.uniform1i(u.u_style, PRINT_TEXTURES.indexOf(opts.texture));
    const stops = inkStops(opts.ink).slice(0, 8);
    gl.uniform3fv(u.u_stops, stops.flat());
    gl.uniform1i(u.u_count, stops.length);
    gl.uniform1i(u.u_original, opts.original ? 1 : 0);
    gl.uniform1i(u.u_overlay, opts.overlay ? 1 : 0);
    gl.uniform1f(u.u_seed, seedOf(opts.src));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return createImageBitmap(canvas);
  });
  queue = job.catch(() => null);
  return job.catch(() => null);
}
