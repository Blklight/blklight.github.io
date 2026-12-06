export type PatternKind = "circles" | "grid" | "stripes";

export interface Shape {
  t: "circle" | "rect" | "line" | "half";
  x: number;
  y: number;
  /** Size: radius, side or stroke length. */
  s: number;
  /** Which of the two colours. */
  c: 0 | 1;
  /** Lines only: falls to the left. */
  flip?: boolean;
}

/** FNV-1a hash of the title: the pattern a book gets before any reroll. */
export function seedFrom(title: string): number {
  let h = 2166136261;
  for (const ch of title) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2 ** 31;
}

function random(seed: number) {
  let h = seed || 1;
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

/** A geometric print over the whole open jacket, the same for the same seed. */
export function patternShapes(
  seed: number,
  kind: PatternKind,
  width: number,
  height: number,
): Shape[] {
  const r = random(seed);
  const shapes: Shape[] = [];
  if (kind === "circles") {
    const cell = 100;
    for (let y = 0; y < height + cell / 2; y += cell)
      for (let x = 0; x < width + cell / 2; x += cell) {
        const v = r();
        if (v < 0.25) continue;
        const c = v > 0.7 ? 1 : 0;
        if (v > 0.85) shapes.push({ t: "half", x, y, s: cell / 2, c });
        else
          shapes.push({
            t: "circle",
            x: x + cell / 2,
            y: y + cell / 2,
            s: 16 + v * 34,
            c,
          });
      }
  } else if (kind === "grid") {
    const cell = 60;
    for (let y = 0; y < height; y += cell)
      for (let x = 0; x < width; x += cell) {
        const v = r();
        const c = v > 0.82 ? 1 : 0;
        if (v < 0.4) shapes.push({ t: "rect", x: x + 26, y: y + 26, s: 8, c });
        else if (v < 0.6) shapes.push({ t: "line", x, y, s: cell, c });
        else if (v < 0.75)
          shapes.push({ t: "line", x, y, s: cell, c, flip: true });
        else shapes.push({ t: "rect", x: x + 6, y: y + 6, s: cell - 12, c });
      }
  } else {
    let x = 0;
    while (x < width) {
      const w = 12 + Math.round(r() * 60);
      shapes.push({ t: "rect", x, y: 0, s: w, c: r() > 0.7 ? 1 : 0 });
      x += w + 10 + Math.round(r() * 50);
    }
  }
  return shapes;
}
