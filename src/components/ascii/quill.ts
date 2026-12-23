import { type AsciiScene, during } from "./raster";
import {
  createDesk,
  drawSheets,
  linesIn,
  onSheet,
  type Point,
  SWAP,
  textInk,
} from "./sheet";

const ENDS = [0.9, 0.84, 0.92, 0.78, 0.88, 0.7];
const LENGTH = 1.3;
const PART = { vane: 6, shaft: 7 };

/** A sheet under a quill that writes it line by line. */
export const quillScene: AsciiScene = (cols, rows, time, look = [0, 0]) => {
  const stage = createDesk(cols, rows, look);
  const { plot, each, toFrame } = stage;
  const lines = Math.min(ENDS.length, linesIn(stage, 0.68));
  // The last line stops short, so the quill rests over the sheet.
  const endAt = (row: number) => (row === lines - 1 ? 0.5 : ENDS[row]);
  // The still drawing is a finished sheet.
  const writing =
    time === 0 || time === 1
      ? lines
      : Math.max(0, (time - SWAP) / (0.96 - SWAP)) * lines;
  const line = Math.min(lines - 1, Math.floor(writing));
  // At the end of each line the quill goes back to the margin.
  const stroke = Math.min(1, (writing - line) / 0.84);

  drawSheets(stage, time, (u, v, finished) => {
    // The title.
    if (v > 0.09 && v < 0.19) return u > 0.1 && u < 0.62 ? 0.85 : 0;
    const at = ((v - 0.26) / 0.68) * lines;
    if (at < 0 || at >= lines) return 0;
    const row = Math.floor(at);
    const written = finished || row < line ? 1 : row > line ? 0 : stroke;
    return textInk(at, u, endAt(row), written);
  });

  const endOf = (row: number, t: number) => 0.1 + (endAt(row) - 0.1) * t;
  const back = during(writing - line, 0.84, 1);
  const next = Math.min(lines - 1, line + 1);
  const across =
    writing >= lines
      ? endOf(line, 1)
      : endOf(line, stroke) * (1 - back) + 0.1 * back;
  const down =
    0.26 +
    ((line + 0.5 + (writing < lines ? (next - line) * back : 0)) / lines) *
      0.68;
  // While the sheets change, it goes from the last line up to the first.
  const swap = time > 0 && time < SWAP ? during(time, 0, SWAP) : 1;
  const u = swap < 1 ? endOf(lines - 1, 1) * (1 - swap) + 0.1 * swap : across;
  const v =
    swap < 1
      ? 0.26 + ((lines - 0.5) * (1 - swap) + 0.5 * swap) * (0.68 / lines)
      : down;
  const lift =
    0.4 * Math.sin((swap % 1) * Math.PI) + 0.1 * Math.sin(back * Math.PI);
  const shake = writing < lines ? Math.sin(writing * 40) * 0.03 : 0;
  const nib = onSheet(u, v, 0.03 + lift);

  const lean: Point = [0.42 + shake, 0.3, 0.86];
  const at = (t: number, side: number): Point => {
    // The feather curves away from the hand.
    const bend = t * t * 0.16;
    return [
      nib[0] + lean[0] * t * LENGTH + bend + side * 0.86,
      nib[1] + lean[1] * t * LENGTH,
      nib[2] + lean[2] * t * LENGTH - side * 0.42,
    ];
  };
  each(LENGTH, (t) => {
    plot(...at(t, 0), 1, PART.shaft);
    if (t < 0.26) return;
    const along = (t - 0.26) / 0.74;
    const wide = 0.25 * Math.sin(Math.min(1, along * 1.02) ** 0.7 * Math.PI);
    each(0.55, (s) => {
      const side = (s - 0.5) * 2;
      // Barbs: slanted lines from the shaft, with a notch or two.
      const barb = (along * 9 + Math.abs(side) * 1.4) % 1;
      if (barb < 0.12 && Math.abs(side) > 0.45) return;
      plot(...at(t, side * wide), barb < 0.5 ? 0.42 : 0.14, PART.vane);
    });
  });
  return toFrame();
};
