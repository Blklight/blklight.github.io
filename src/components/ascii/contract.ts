import { type AsciiScene, during } from "./raster";
import {
  createDesk,
  drawSheets,
  linesIn,
  onSheet,
  SHEET_PART,
  SWAP,
  textInk,
} from "./sheet";

const ENDS = [0.9, 0.86, 0.9, 0.6, 0.88];
const SEAL = { u: 0.78, v: 0.74, radius: 0.2 };
const PART = { pen: 6, stamp: 7 };

/** The signature at `t` of its way: loops that get smaller, then a flourish. */
const signature = (t: number): [u: number, v: number] => {
  const size = 0.15 * (1 - 0.6 * t);
  return [
    0.15 + 0.4 * t + 0.045 * Math.sin(t * 20),
    0.72 - size * Math.cos(t * 20),
  ];
};

/** A contract that is signed, then sealed. */
export const contractScene: AsciiScene = (cols, rows, time, look = [0, 0]) => {
  const stage = createDesk(cols, rows, look);
  const { plot, each, toFrame } = stage;
  const still = time === 0 || time === 1;
  const lines = Math.min(ENDS.length, linesIn(stage, 0.3));
  const signed = still ? 1 : during(time, SWAP + 0.02, 0.64);
  const sealed = still || time > 0.8;

  drawSheets(stage, time, (u, v, finished) => {
    if (v > 0.07 && v < 0.15) return u > 0.3 && u < 0.7 ? 0.85 : 0;
    const at = ((v - 0.2) / 0.3) * lines;
    if (at >= 0 && at < lines) return textInk(at, u, ENDS[Math.floor(at)]);
    // The line to sign on.
    if (v > 0.89 && v < 0.93 && u > 0.1 && u < 0.56) return 0.7;
    if (!finished && !sealed) return 0;
    const far = Math.hypot((u - SEAL.u) * 1.7, (v - SEAL.v) * 1.4);
    if (far > SEAL.radius) return 0;
    return far > SEAL.radius * 0.72 || far < SEAL.radius * 0.36 ? 0.95 : 0.15;
  });

  each(5 * signed, (t) => {
    const [u, v] = signature(t * signed);
    if (signed > 0) plot(...onSheet(u, v, 0.012), 1, SHEET_PART.ink);
  });

  // The pen waits over the start of the signature while the sheets change.
  const swap = still ? 1 : during(time, 0, SWAP);
  const [startU, startV] = signature(0);
  const [endU, endV] = signature(1);
  const [u, v] =
    swap < 1
      ? [endU * (1 - swap) + startU * swap, endV * (1 - swap) + startV * swap]
      : signature(signed);
  const nib = onSheet(u, v, 0.03 + 0.35 * Math.sin((swap % 1) * Math.PI));
  each(0.8, (t) =>
    each(0.25, (s) => {
      const thick = t < 0.16 ? 0.055 * (t / 0.16) : 0.055;
      const side = (s - 0.5) * 2 * thick;
      const band = t > 0.16 && t < 0.2;
      plot(
        nib[0] + 0.5 * t + side * 0.85,
        nib[1] + 0.22 * t,
        nib[2] + 0.75 * t - side * 0.5,
        band ? 0.1 : t < 0.16 ? 0.5 : 0.95,
        PART.pen,
      );
    }),
  );

  // The stamp comes from above, presses, and goes back up.
  if (time > 0.64 && time < 1) {
    const high = 1.6 * (1 - during(time, 0.64, 0.8) + during(time, 0.85, 1));
    const [x, y] = onSheet(SEAL.u, SEAL.v);
    each(0.62, (h) => {
      const wide = h < 0.3 ? 0.21 : h < 0.72 ? 0.06 : 0.11;
      each(1.4, (a) => {
        const angle = a * 2 * Math.PI;
        each(0.21, (r) => {
          // Only the rim is needed, but for the tops.
          const top = Math.abs(h - 0.3) < 0.02 || h > 0.98;
          if (!top && r < 1) return;
          plot(
            x + Math.cos(angle) * wide * r,
            y + Math.sin(angle) * wide * r,
            0.02 + high + h * 0.62,
            top ? 0.1 : 0.55 + 0.4 * Math.max(0, Math.cos(angle)),
            PART.stamp,
          );
        });
      });
    });
  }
  return toFrame();
};
