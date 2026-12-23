import { createStage, during } from "./raster";

type Stage = ReturnType<typeof createStage>;
export type Point = [x: number, y: number, z: number];

const WIDTH = 1.7;
const DEPTH = 1.4;
const THICK = 0.09;

export const SHEET_PART = { shadow: 0, stack: 1, sheet: 2, old: 3, ink: 4 };
/** How long the finished sheet takes to leave, in parts of the loop. */
export const SWAP = 0.22;

/** A point of the sheet, from its upper left corner. */
export const onSheet = (u: number, v: number, z = 0): Point => [
  (u - 0.5) * WIDTH,
  (0.5 - v) * DEPTH,
  z,
];

/** The room both sheets on a table take. */
export const createDesk = (
  cols: number,
  rows: number,
  look: [number, number],
) =>
  createStage(cols, rows, look, {
    width: 2.6,
    tall: 1.95,
    below: 0.68,
    height: 0.8,
  });

/** Lines of text that fit in `part` of the sheet, at two rows of characters each. */
export const linesIn = (stage: Stage, part: number) =>
  Math.max(2, Math.floor((part * DEPTH * stage.rowsPerUnit * 0.72) / 2));

/** The ink of line number `at` when the pen has gone `written` of its length. */
export const textInk = (at: number, u: number, end: number, written = 1) =>
  Math.abs((at % 1) - 0.5) < 0.17 && u > 0.1 && u < 0.1 + (end - 0.1) * written
    ? 0.5
    : 0;

/**
 * A pile of paper. Through the first part of the loop the finished sheet
 * slides away and uncovers the next one, so the loop ends where it starts.
 */
export function drawSheets(
  { plot, each }: Stage,
  time: number,
  print: (u: number, v: number, finished: boolean) => number,
) {
  each(WIDTH + 0.5, (a) =>
    each(DEPTH + 0.3, (b) =>
      plot(
        (a - 0.5) * (WIDTH + 0.5) + 0.05,
        (b - 0.5) * (DEPTH + 0.3) - 0.05,
        -THICK - 0.1,
        0.09,
        SHEET_PART.shadow,
      ),
    ),
  );
  const leaving = during(time, 0, SWAP);
  each(WIDTH, (u) => {
    each(DEPTH, (v) => {
      const [x, y] = onSheet(u, v);
      plot(x, y, 0, print(u, v, false), SHEET_PART.sheet);
      if (time > 0 && time < SWAP)
        plot(
          x - leaving * 2.6,
          y,
          0.02 + Math.sin(leaving * Math.PI) * 0.3 * (1 - u),
          print(u, v, true),
          SHEET_PART.old,
        );
    });
    each(THICK, (h) =>
      plot(...onSheet(u, 1, -h * THICK), 0.8, SHEET_PART.stack),
    );
  });
  each(DEPTH, (v) =>
    each(THICK, (h) => {
      plot(...onSheet(0, v, -h * THICK), 0.8, SHEET_PART.stack);
      plot(...onSheet(1, v, -h * THICK), 0.8, SHEET_PART.stack);
    }),
  );
}
