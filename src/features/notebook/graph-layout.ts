import type { PageEdge } from "./types";

export type Point = { x: number; y: number };

const ROUNDS = 300;
/** Room kept at the sides for the titles, and above and below for the dots. */
const PAD = { x: 72, y: 40 };
const MAX_REACH = 150;
/** Space a dot and its title take; two pages never sit closer than this on both axes. */
const LABEL = { width: 136, height: 46 };
const MAX_STRETCH = 1.25;

/** One entry per linked pair, whichever page links to the other; links to pages that are not there are dropped. */
export function linkedPairs(ids: string[], edges: PageEdge[]): PageEdge[] {
  const known = new Set(ids);
  const seen = new Set<string>();
  return edges.filter(({ from, to }) => {
    if (!known.has(from) || !known.has(to)) return false;
    const key = [from, to].sort().join(" ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Places pages in a box: they push each other away, links pull, the center holds the loose ones. Starts from a
 * spiral, not from chance, so the same notebook always draws the same graph.
 * shortcut: every pair is compared each round, use d3-force when notebooks pass ~200 pages.
 */
export function layoutGraph(
  ids: string[],
  pairs: PageEdge[],
  width: number,
  height: number,
): Map<string, Point> {
  const center = { x: width / 2, y: height / 2 };
  const reach = Math.min(
    MAX_REACH,
    0.8 * Math.sqrt((width * height) / Math.max(1, ids.length)),
  );
  const points = ids.map((_, i) => {
    const angle = i * 2.4;
    const radius = reach * 0.6 * Math.sqrt(i);
    return {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
  });
  const index = new Map(ids.map((id, i) => [id, i]));
  const links = pairs.map(
    ({ from, to }) =>
      [index.get(from) as number, index.get(to) as number] as const,
  );

  for (let round = 0; round < ROUNDS; round++) {
    const push = points.map((p) => ({
      x: (center.x - p.x) * 0.3,
      y: (center.y - p.y) * 0.3,
    }));
    const apply = (
      a: number,
      b: number,
      force: (distance: number) => number,
    ) => {
      const dx = points[a].x - points[b].x;
      const dy = points[a].y - points[b].y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const f = force(distance) / distance;
      push[a].x += dx * f;
      push[a].y += dy * f;
      push[b].x -= dx * f;
      push[b].y -= dy * f;
    };
    for (let a = 0; a < points.length; a++)
      for (let b = a + 1; b < points.length; b++)
        apply(a, b, (d) => (reach * reach) / d);
    for (const [a, b] of links) apply(a, b, (d) => -(d * d) / reach);

    const step = reach * 0.3 * (1 - round / ROUNDS);
    points.forEach((p, i) => {
      const size = Math.max(1, Math.hypot(push[i].x, push[i].y));
      const move = Math.min(size, step) / size;
      p.x += push[i].x * move;
      p.y += push[i].y * move;
    });
  }
  fit(points, width, height);
  separate(points, width, height);
  return new Map(ids.map((id, i) => [id, points[i]]));
}

/** Centers the drawing and scales each axis to the box, without blowing a small one up. */
function fit(points: Point[], width: number, height: number) {
  for (const [axis, size] of [
    ["x", width],
    ["y", height],
  ] as const) {
    const values = points.map((p) => p[axis]);
    const min = Math.min(...values);
    const span = Math.max(...values) - min;
    const scale = Math.min(
      MAX_STRETCH,
      (size - 2 * PAD[axis]) / Math.max(1, span),
    );
    for (const p of points)
      p[axis] = size / 2 + (p[axis] - min - span / 2) * scale;
  }
}

/** Moves apart the pages whose titles would cover each other, along the shorter way out. */
function separate(points: Point[], width: number, height: number) {
  for (let round = 0; round < ROUNDS; round++) {
    let moved = false;
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i];
        const b = points[j];
        const overX = LABEL.width - Math.abs(a.x - b.x);
        const overY = LABEL.height - Math.abs(a.y - b.y);
        if (overX <= 0.5 || overY <= 0.5) continue;
        moved = true;
        const axis = overX < overY ? "x" : "y";
        const half =
          (Math.min(overX, overY) / 2) * (a[axis] < b[axis] ? 1 : -1);
        const [limit, pad] = axis === "x" ? [width, PAD.x] : [height, PAD.y];
        a[axis] = clamp(a[axis] - half, pad, limit - pad);
        b[axis] = clamp(b[axis] + half, pad, limit - pad);
      }
    if (!moved) return;
  }
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
