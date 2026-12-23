import { glyphFor, SUB_COLS, SUB_ROWS } from "./glyphs";

/** A drawing in two strengths of ink, one over the other: the shape, and what is printed or in the shade. */
export interface AsciiFrame {
  solid: string;
  soft: string;
}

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

/** Where the reader looks from: turned around the object, and how high above it, in radians. */
export interface Camera {
  yaw: number;
  height: number;
  /** Characters of width per unit of the scene, at its center. */
  scale: number;
  /** Where the center of the scene falls, in characters. */
  center: [number, number];
}

/** A character's width over its height, as `glyphs` measured it. */
export const CHAR_ASPECT = 60 / 112;
const DISTANCE = 6;

/** A small z-buffer whose dots are parts of a character. */
export function createRaster(cols: number, rows: number, camera: Camera) {
  const width = cols * SUB_COLS;
  const height = rows * SUB_ROWS;
  const inks = new Float32Array(width * height);
  const parts = new Uint8Array(width * height);
  const depths = new Float32Array(width * height).fill(-Infinity);
  const sinYaw = Math.sin(camera.yaw);
  const cosYaw = Math.cos(camera.yaw);
  const sinUp = Math.sin(camera.height);
  const cosUp = Math.cos(camera.height);

  return {
    /** Samples per unit that leave no holes. */
    density: camera.scale * SUB_COLS * 1.5,

    /** Puts a point of a surface. `ink` goes from 0, the paper, to 1; `part` tells surfaces apart. */
    plot(x: number, y: number, z: number, ink: number, part: number) {
      const across = x * cosYaw - y * sinYaw;
      const away = x * sinYaw + y * cosYaw;
      const near = z * sinUp - away * cosUp;
      const zoom = (DISTANCE / (DISTANCE - near)) * camera.scale;
      const col = Math.floor((camera.center[0] + across * zoom) * SUB_COLS);
      const row = Math.floor(
        (camera.center[1] - (away * sinUp + z * cosUp) * zoom * CHAR_ASPECT) *
          SUB_ROWS,
      );
      if (col < 0 || col >= width || row < 0 || row >= height) return;
      const at = row * width + col;
      if (near <= depths[at]) return;
      depths[at] = near;
      inks[at] = ink;
      parts[at] = part;
    },

    toFrame(): AsciiFrame {
      const edge = (at: number, other: number) =>
        parts[at] !== parts[other] && depths[at] >= depths[other];
      const solid: string[] = [];
      const soft: string[] = [];
      const cell = new Array<number>(SUB_COLS * SUB_ROWS);
      for (let row = 0; row < rows; row++) {
        let strong = "";
        let weak = "";
        for (let col = 0; col < cols; col++) {
          let shape = false;
          for (let i = 0; i < cell.length; i++) {
            const x = col * SUB_COLS + (i % SUB_COLS);
            const y = row * SUB_ROWS + Math.floor(i / SUB_COLS);
            const at = y * width + x;
            const outlined =
              parts[at] > 0 &&
              ((x > 0 && edge(at, at - 1)) ||
                (x < width - 1 && edge(at, at + 1)) ||
                (y > 0 && edge(at, at - width)) ||
                (y < height - 1 && edge(at, at + width)));
            shape ||= outlined || inks[at] > 0.7;
            cell[i] = outlined ? Math.max(0.8, inks[at]) : inks[at];
          }
          const char = glyphFor(cell);
          strong += shape ? char : " ";
          weak += shape ? " " : char;
        }
        solid.push(strong);
        soft.push(weak);
      }
      return { solid: solid.join("\n"), soft: soft.join("\n") };
    },
  };
}

/** How much an object is turned on the table; less when there are few rows to draw it with. */
const turned = (rows: number) =>
  -0.34 * Math.min(1, Math.max(0.35, (rows - 10) / 14));

/** A raster for a scene of this size, in its own units. `below` is how much of it falls under the center. */
export function createStage(
  cols: number,
  rows: number,
  [lookX, lookY]: [number, number],
  size: { width: number; tall: number; below: number; height: number },
) {
  const turn = turned(rows);
  const scale = Math.min(
    cols / (size.width - turn * 0.6),
    rows / CHAR_ASPECT / (size.tall - turn * 0.8),
  );
  const raster = createRaster(cols, rows, {
    yaw: turn - lookX * 0.4,
    height: size.height + lookY * 0.22,
    scale,
    center: [cols / 2, rows - (size.below - turn * 0.45) * scale * CHAR_ASPECT],
  });
  return {
    ...raster,
    /** Rows of characters per unit. */
    rowsPerUnit: scale * CHAR_ASPECT,
    /** Visits a length from 0 to 1, with no holes. */
    each(length: number, visit: (t: number) => void) {
      const steps = Math.ceil(length * raster.density);
      for (let i = 0; i <= steps; i++) visit(i / steps);
    },
  };
}

const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** How far `time` has gone from `start` to `end`, slow at both ends. */
export function during(time: number, start: number, end: number): number {
  const t = clamp((time - start) / (end - start));
  return t * t * (3 - 2 * t);
}
