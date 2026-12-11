// Density run (dark to bright), then the four edge glyphs | - / \.
export const GLYPHS = " .`:-=+*%#@" + "|-/\\";

/** Drawn once into an atlas the ASCII texture samples. */
export function glyphAtlas() {
  const w = 32;
  const h = 52;
  const atlas = document.createElement("canvas");
  atlas.width = w * GLYPHS.length;
  atlas.height = h;
  const ctx = atlas.getContext("2d") as CanvasRenderingContext2D;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, atlas.width, h);
  ctx.fillStyle = "#fff";
  ctx.font = "900 48px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  [...GLYPHS].forEach((glyph, i) => {
    ctx.fillText(glyph, i * w + w / 2, h / 2 + 2);
  });
  return atlas;
}
