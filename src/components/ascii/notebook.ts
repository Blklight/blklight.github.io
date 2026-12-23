import { type AsciiFrame, CHAR_ASPECT, createRaster } from "./raster";

/**
 * Draws one moment of a loop, in `cols` by `rows` characters. `time`
 * goes from 0 to 1; `look` is where the pointer is, from -1 to 1 each way.
 */
export type AsciiScene = (
  cols: number,
  rows: number,
  time: number,
  look?: [number, number],
) => AsciiFrame;

/** Heights and depths are in page widths. */
const DEPTH = 1.25;
const RIM = 0.06;
const BASE = -0.13;
/** Pages in the air, and how much of the loop each one takes. */
const LEAVES = 3;
const FLIGHT = 0.6;

const PART = { shadow: 0, cover: 1, stack: 2, side: 3, ring: 4, leaf: 5 };

const LINES = [0.9, 0.78, 0.94, 0.6, 0.88, 0.7, 0.92, 0.5];
const BARS = [0.35, 0.55, 0.45, 0.8, 1];

/** How the paper swells as it leaves the spine. */
const swell = (u: number) => 0.1 * (1 - Math.exp(-u * 9)) * (1 - 0.4 * u);
const ease = (t: number) => t * t * (3 - 2 * t);

/** What is printed at `u` from the spine and `v` from the top, with `lines` of text to a page. */
function print(left: boolean, u: number, v: number, lines: number): number {
  const across = left ? 1 - u : u;
  if (left && v < 0.46) {
    if (v < 0.1 || across < 0.12 || across > 0.86) return 0;
    if (v > 0.43) return 0.75;
    const bar = ((across - 0.14) / 0.7) * BARS.length;
    const tall = BARS[Math.floor(bar)] ?? 0;
    return bar % 1 < 0.68 && (0.43 - v) / 0.31 < tall ? 0.9 : 0;
  }
  const line = ((v - 0.05) / 0.9) * lines;
  const written =
    line > 0 &&
    line < lines &&
    Math.abs((line % 1) - 0.5) < 0.17 &&
    across > 0.14 &&
    across < LINES[Math.floor(line)];
  return written ? 0.5 : 0;
}

/** An open notebook in perspective, whose pages keep turning to the left. `turned` is how it lies on the table. */
const createNotebook =
  (turned: number): AsciiScene =>
  (cols, rows, time, [lookX, lookY] = [0, 0]) => {
    const scale = Math.min(
      cols / (2.5 + Math.abs(turned) * 0.9),
      rows / CHAR_ASPECT / (1.95 + Math.abs(turned)),
    );
    const raster = createRaster(cols, rows, {
      yaw: turned - lookX * 0.4,
      height: 0.8 + lookY * 0.22,
      scale,
      center: [
        cols / 2,
        rows - (0.72 + Math.abs(turned) * 0.45) * scale * CHAR_ASPECT,
      ],
    });
    const { plot, density } = raster;
    // A line of text takes at least two rows of characters, so that each one reads as a line.
    const lines = Math.min(
      LINES.length,
      Math.max(3, Math.floor((DEPTH * scale * CHAR_ASPECT * 0.72) / 2)),
    );
    const each = (size: number, visit: (t: number) => void) => {
      const steps = Math.ceil(size * density);
      for (let i = 0; i <= steps; i++) visit(i / steps);
    };

    const leaves = Array.from({ length: LEAVES }, (_, i) => {
      const t = (time - (i * (1 - FLIGHT)) / (LEAVES - 1)) / FLIGHT;
      return ease(Math.min(1, Math.max(0, t))) * Math.PI;
    }).filter((angle) => angle > 0 && angle < Math.PI);

    // The shadow on the table, and the cover that shows around the pages.
    each(2.5, (a) =>
      each(DEPTH + 0.3, (b) => {
        const x = (a - 0.5) * 2.5;
        const y = (b - 0.5) * (DEPTH + 0.3);
        plot(x + 0.06, y - 0.06, BASE - 0.12, 0.09, PART.shadow);
        if (Math.abs(x) < 1 + RIM && Math.abs(y) < DEPTH / 2 + RIM)
          plot(x, y, BASE, 0.95, PART.cover);
      }),
    );

    for (const left of [true, false]) {
      const sign = left ? -1 : 1;
      each(1, (u) => {
        const top = swell(u);
        // The paper darkens where it goes down into the spine, and under a page in the air.
        let shade = 0.55 * Math.exp(-u * 11);
        for (const angle of leaves) {
          const reach = Math.cos(angle) * sign;
          if (reach > 0 && u < reach + 0.1) shade += 0.12;
        }
        each(DEPTH, (v) =>
          plot(
            sign * u,
            (0.5 - v) * DEPTH,
            top,
            Math.max(print(left, u, v, lines), shade),
            PART.stack,
          ),
        );
        // The sheets, seen from the front.
        each(top - BASE, (h) =>
          plot(sign * u, -DEPTH / 2, BASE + (top - BASE) * h, 0.45, PART.side),
        );
      });
      each(DEPTH, (v) =>
        each(swell(1) - BASE, (h) =>
          plot(
            sign,
            (0.5 - v) * DEPTH,
            BASE + (swell(1) - BASE) * h,
            0.45,
            PART.side,
          ),
        ),
      );
    }

    leaves.forEach((angle, i) => {
      const steps = Math.ceil(density * 1.2);
      let x = 0;
      let z = 0;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        // The free edge lags behind, so the paper bends.
        const lean = angle - 1.15 * u * Math.sin(angle);
        x += Math.cos(lean) / steps;
        z += Math.sin(lean) / steps;
        const left = lean > Math.PI / 2;
        // The light comes from the upper left.
        const shade = 0.2 * Math.max(0, Math.sin(lean)) * (left ? 0.35 : 1);
        const rest = swell(u) * Math.abs(Math.cos(angle)) + 0.01;
        each(DEPTH, (v) =>
          plot(
            x,
            (0.5 - v) * DEPTH,
            z + rest,
            Math.max(print(left, u, v, lines), shade),
            PART.leaf + i,
          ),
        );
      }
    });

    for (let ring = 0; ring < 9; ring++)
      each(0.12, (a) =>
        plot(
          (a - 0.5) * 0.12,
          ((ring + 0.5) / 9 - 0.5) * DEPTH,
          0.07 + 0.05 * Math.sin(a * Math.PI),
          1,
          PART.ring,
        ),
      );

    return raster.toFrame();
  };

export const notebookScene = createNotebook(0);
export const turnedNotebookScene = createNotebook(-0.3);
