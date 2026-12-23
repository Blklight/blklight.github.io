import { type AsciiScene, createStage, during } from "./raster";

const PRINTER = { width: 2, depth: 0.8, height: 0.42 };
const PAPER = { width: 1.25, length: 1.12 };
const PART = { shadow: 0, front: 1, top: 2, slot: 3, paper: 4, old: 5, key: 6 };

const ITEMS = [0.5, 0.42, 0.56, 0.38, 0.48];

/** What is on the receipt: the shop, the items with their prices, and the total. */
function print(u: number, v: number, rows: number): number {
  if (v < 0.17) return v > 0.06 && u > 0.28 && u < 0.72 ? 0.85 : 0;
  if (v > 0.8)
    return v < 0.92 && ((u > 0.1 && u < 0.36) || (u > 0.6 && u < 0.9))
      ? 0.95
      : 0;
  if (v > 0.73 && v < 0.77) return u > 0.1 && u < 0.9 ? 0.6 : 0;
  const at = ((v - 0.2) / 0.52) * rows;
  const item = ITEMS[Math.floor(at)];
  return Math.abs((at % 1) - 0.5) < 0.18 &&
    ((u > 0.1 && u < item) || (u > 0.72 && u < 0.9))
    ? 0.5
    : 0;
}

/** A small printer that lets a receipt out line by line. */
export const receiptScene: AsciiScene = (cols, rows, time, look = [0, 0]) => {
  const { plot, each, rowsPerUnit, toFrame } = createStage(cols, rows, look, {
    width: 2.7,
    tall: 2.3,
    below: 0.5,
    height: 0.5,
  });
  const items = Math.min(
    ITEMS.length,
    Math.max(2, Math.floor((0.52 * PAPER.length * rowsPerUnit * 0.88) / 2)),
  );
  const { width, depth, height } = PRINTER;
  const still = time === 0 || time === 1;

  each(width + 0.5, (a) =>
    each(depth + 0.4, (b) =>
      plot(
        (a - 0.5) * (width + 0.5),
        (b - 0.5) * (depth + 0.4),
        -height - 0.02,
        0.09,
        PART.shadow,
      ),
    ),
  );
  each(width, (a) => {
    const x = (a - 0.5) * width;
    each(depth, (b) => {
      const y = (b - 0.5) * depth;
      const slot = Math.abs(y - 0.05) < 0.07 && Math.abs(x) < 0.72;
      plot(x, y, 0, slot ? 1 : 0.12, slot ? PART.slot : PART.top);
    });
    each(height, (h) => {
      const key = h > 0.3 && h < 0.7 && a > 0.72 && a < 0.92;
      plot(
        x,
        -depth / 2,
        -h * height,
        key ? 0.05 : 0.8,
        key ? PART.key : PART.front,
      );
    });
  });
  for (const x of [-width / 2, width / 2])
    each(depth, (b) =>
      each(height, (h) =>
        plot(x, (b - 0.5) * depth, -h * height, 0.6, PART.front),
      ),
    );

  /** `out` is how much of the paper left the printer, and `up` how far it has flown. */
  const paper = (out: number, up: number, part: number) =>
    each(PAPER.length * out, (t) => {
      const along = t * out;
      const rise = along * PAPER.length;
      // The free end leans back.
      const back = 0.05 + 0.3 * rise * rise;
      each(PAPER.width, (u) =>
        plot(
          (u - 0.5) * PAPER.width,
          back + up * 0.3,
          rise * 0.94 + up,
          Math.max(print(u, out - along, items), 0.02),
          part,
        ),
      );
    });

  if (still) paper(1, 0, PART.paper);
  else {
    if (time < 0.24) paper(1, during(time, 0, 0.24) * 2, PART.old);
    // It comes out in steps, one for each line.
    const steps = items + 3;
    const done = Math.min(1, Math.max(0, (time - 0.22) / 0.7)) * steps;
    const step = Math.floor(done);
    const out = Math.min(1, (step + during(done - step, 0, 0.6)) / steps);
    if (out > 0) paper(out, 0, PART.paper);
  }
  return toFrame();
};
