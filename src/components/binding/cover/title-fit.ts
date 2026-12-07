/**
 * Largest type size (≤ max, ≥ min) at which the title's longest word fits in
 * `width`, so a big title breaks only between words. `em` is the average glyph
 * width as a fraction of the size.
 */
export function titleSize(
  title: string,
  {
    width,
    max,
    min,
    em,
  }: { width: number; max: number; min: number; em: number },
): number {
  const longest = Math.max(1, ...title.split(/\s+/).map((w) => w.length));
  return Math.max(min, Math.min(max, Math.floor(width / (longest * em))));
}
