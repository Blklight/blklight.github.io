/**
 * Print textures rendered by ONE shared WebGL2 context for the whole page.
 * Each image is drawn once per (texture, ink, size) into an ImageBitmap that a
 * bitmaprenderer canvas shows; nothing re-runs on hover or scroll. Browsers
 * cap live WebGL contexts (~16), so a context per card is not an option.
 * Ink colors come from the cover filter presets (gradient map stops).
 */
import { IMAGE_FILTERS } from "../presets";
import { GLYPHS, glyphAtlas } from "./glyphs";
import { PRINT_TEXTURES, type PrintTexture } from "./ids";
import { FRAG } from "./textures";

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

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
      "u_img",
      "u_size",
      "u_scale",
      "u_crop",
      "u_style",
      "u_stops",
      "u_count",
      "u_original",
      "u_overlay",
      "u_seed",
      "u_glyphs",
      "u_glyphCount",
    ].map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  gl.uniform1i(uniforms.u_img, 0);
  gl.uniform1i(uniforms.u_glyphs, 1);
  gl.uniform1f(uniforms.u_glyphCount, GLYPHS.length);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    glyphAtlas(),
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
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
  /** 1 = none; scales around the focal point, like the cover's zoom. */
  zoom?: number;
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
    const zoom = Math.max(1, opts.zoom ?? 1);
    const sx = (imgRatio > boxRatio ? boxRatio / imgRatio : 1) / zoom;
    const sy = (imgRatio > boxRatio ? 1 : imgRatio / boxRatio) / zoom;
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
