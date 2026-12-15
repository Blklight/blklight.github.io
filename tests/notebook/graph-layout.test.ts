import { describe, expect, it } from "vitest";
import { layoutGraph, linkedPairs } from "@/features/notebook/graph-layout";

const ids = Array.from({ length: 12 }, (_, i) => `p${i}`);

describe("notebook graph", () => {
  it("draws one line per pair and skips pages that are gone", () => {
    expect(
      linkedPairs(
        ["a", "b"],
        [
          { from: "a", to: "b" },
          { from: "b", to: "a" },
          { from: "a", to: "gone" },
        ],
      ),
    ).toEqual([{ from: "a", to: "b" }]);
  });

  it("keeps every page inside the box and its title clear of the others, the same way each time", () => {
    const pairs = [{ from: "p0", to: "p11" }];
    const at = layoutGraph(ids, pairs, 390, 520);
    const points = [...at.values()];
    for (const { x, y } of points) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(390);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(520);
    }
    points.forEach((a, i) => {
      for (const b of points.slice(i + 1))
        expect(Math.abs(a.x - b.x) > 130 || Math.abs(a.y - b.y) > 40).toBe(
          true,
        );
    });
    expect(layoutGraph(ids, pairs, 390, 520)).toEqual(at);
  });

  it("brings linked pages closer", () => {
    const gap = (pairs: { from: string; to: string }[]) => {
      const at = layoutGraph(ids, pairs, 1000, 600);
      const [a, b] = [at.get("p3"), at.get("p10")];
      return Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
    };
    expect(gap([{ from: "p3", to: "p10" }])).toBeLessThan(gap([]));
  });
});
