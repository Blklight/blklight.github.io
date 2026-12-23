/** Draws one moment of a loop, as text of `cols` by `rows` characters. `turn` goes from 0 to 1. */
export type AsciiScene = (cols: number, rows: number, turn: number) => string;

/** A mono character is about this much narrower than its line. */
const CHAR_ASPECT = 0.6;
const TILT = 0.8;
/** How much a standing page rises, so that it fits the headroom. */
const RISE = 0.46;
/** How much the far edge is narrower than the near one. */
const TAPER = 0.14;
/** Page height on the screen, and the room above it for the page that turns, in page widths. */
const HEIGHT = 0.8;
const HEADROOM = 0.42;

type Side = "left" | "right";

const LINES = [0.62, 0.86, 0.74, 0.88, 0.5, 0.8, 0.7];
const BARS = [0.35, 0.6, 0.45, 0.85, 1];

/** What is on a page at `u` from the spine, on its row `row` of `last`. */
function ink(side: Side, u: number, row: number, last: number): string {
  if (row === 0 || row === last) return "=";
  if (u < 0.12) return " ";
  // The left page has a chart above its text.
  const chart = side === "left" ? Math.max(3, Math.round(last * 0.45)) : 0;
  if (row <= chart) {
    const across = ((0.88 - u) / 0.72) * BARS.length;
    const bar = BARS[Math.floor(across)];
    return bar && across % 1 > 0.3 && (chart - row + 1) / chart <= bar
      ? "#"
      : ".";
  }
  // The left page is written from its outer edge to the spine.
  const along = side === "left" ? 1 - u : u - 0.06;
  return (row - chart) % 2 === 0 &&
    along > 0.12 &&
    along < LINES[((row - chart) / 2) % LINES.length]
    ? "-"
    : ".";
}

/** An open notebook seen from above, whose right page turns to the left. */
export const notebookScene: AsciiScene = (cols, rows, turn) => {
  const scale = Math.min(
    ((cols - 2) * CHAR_ASPECT) / (2 * (1 + TAPER)),
    (rows - 1) / (HEIGHT + HEADROOM),
  );
  const last = Math.round(HEIGHT * scale);
  const bottom = Math.round((rows + (HEIGHT + HEADROOM) * scale) / 2) - 1;
  const cells = Array<string>(cols * rows).fill(" ");
  const depths = Array<number>(cols * rows).fill(-Infinity);

  const plot = (x: number, z: number, row: number, char: string) => {
    const wide = 1 + TAPER * ((2 * row) / last - 1);
    const col = Math.round((cols - 1) / 2 + (x * wide * scale) / CHAR_ASPECT);
    const line = Math.round(bottom - last + row - z * RISE * scale);
    if (col < 0 || col >= cols || line < 0 || line >= rows) return;
    const at = line * cols + col;
    const near = z * Math.cos(TILT) + (row / scale) * Math.tan(TILT) * 0.7;
    if (near < depths[at]) return;
    depths[at] = near;
    cells[at] = char;
  };

  const steps = Math.ceil(scale * 5);
  /** A page that has gone `angle` of its way over: 0 lies on the right, π on the left. */
  const page = (angle: number, lift = 0) => {
    let x = 0;
    let z = lift;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // The free edge lags behind, so the paper bends.
      const lean = angle - 0.9 * u * Math.sin(angle);
      x += Math.cos(lean) / steps;
      z += Math.sin(lean) / steps;
      const side = lean < Math.PI / 2 ? "right" : "left";
      const edge = u > 1 - CHAR_ASPECT / scale;
      for (let row = 0; row <= last; row++)
        plot(x, z, row, edge ? "|" : ink(side, u, row, last));
    }
  };

  page(Math.PI);
  page(0);
  if (turn > 0 && turn < 1) page(turn * Math.PI, 0.02);
  for (let row = 1; row < last; row += 2) plot(0, 0.05, row, "O");

  return Array.from({ length: rows }, (_, row) =>
    cells.slice(row * cols, (row + 1) * cols).join(""),
  ).join("\n");
};
