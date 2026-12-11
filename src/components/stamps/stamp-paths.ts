// Hand-drawn geometry for the stamps: closed paths with a slight, deterministic wobble.

export const round = (n: number) => Math.round(n * 10) / 10;

/** Slow, deterministic wobble: a hand-drawn line never stays on the exact curve. */
export const wobble = (t: number, seed: number) =>
  0.9 * Math.sin(3 * t + seed) +
  0.55 * Math.sin(7 * t + seed * 2.3) +
  0.3 * Math.sin(13 * t + seed * 4.1);

/** Closed path from a radius function around (cx, cy). */
export function radialPath(
  cx: number,
  cy: number,
  radius: (theta: number) => number,
  steps = 360,
) {
  const points = Array.from({ length: steps }, (_, i) => {
    const theta = (i / steps) * Math.PI * 2;
    const r = radius(theta);
    return `${round(cx + r * Math.cos(theta))} ${round(cy + r * Math.sin(theta))}`;
  });
  return `M${points.join("L")}Z`;
}

/** Rounded square with a few soft, uneven lobes: a wax seal's poured edge. */
export const waxPath = (seed: number) =>
  radialPath(110, 110, (t) => {
    const squircle =
      86 / (Math.abs(Math.cos(t)) ** 5 + Math.abs(Math.sin(t)) ** 5) ** 0.2;
    // Twelve shallow scallops of slightly different heights, so it never looks machined.
    const lobe = Math.sin(12 * t + 0.4) * (3.4 + 0.9 * Math.sin(5 * t + 1));
    return squircle + lobe + wobble(t, seed) * 0.6;
  });

/** Round body with eight notches cut in, like a cog-shaped rubber stamp. */
export const gearPath = (seed: number) =>
  radialPath(110, 110, (t) => {
    const notch = Math.max(0, Math.cos(8 * t + 0.2)) ** 6;
    return 98 - 11 * notch + wobble(t, seed);
  });

/** Polygon with soft corners; `seed` nudges the corners for the retrace. */
export function polyPath(
  corners: [number, number][],
  radius: number,
  seed: number,
) {
  const j = (k: number) => Math.sin(seed * 3.7 + k) * 1.2;
  const points = corners.map(([x, y], i): [number, number] => [
    x + j(i * 2 + 1),
    y + j(i * 2 + 2),
  ]);
  const r = radius + j(9);
  const n = points.length;
  const parts = points.map((p, i) => {
    const prev = points[(i + n - 1) % n];
    const next = points[(i + 1) % n];
    const toward = (q: [number, number]) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return `${round(p[0] + ((q[0] - p[0]) / len) * r)} ${round(p[1] + ((q[1] - p[1]) / len) * r)}`;
    };
    return `${i === 0 ? "M" : "L"}${toward(prev)}Q${round(p[0])} ${round(p[1])} ${toward(next)}`;
  });
  return `${parts.join("")}Z`;
}

export const triPath = (seed: number) =>
  polyPath(
    [
      [110, 10],
      [212, 184],
      [8, 184],
    ],
    24,
    seed,
  );

/** The Blklight mark is nested diamonds: `inset` steps in from the outer one. */
export const diamondPath = (seed: number, inset = 0) =>
  polyPath(
    [
      [110, 6 + inset],
      [214 - inset, 110],
      [110, 214 - inset],
      [6 + inset, 110],
    ],
    inset ? 10 : 16,
    seed,
  );
