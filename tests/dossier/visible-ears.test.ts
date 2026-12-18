import { describe, expect, it } from "vitest";
import { EAR_POSITIONS, visibleEars } from "@/components/dossier/dossier-tabs";

describe("visibleEars", () => {
  it("shows every ear of a trail with up to four sections", () => {
    for (const passed of [0, 2, 4])
      expect(visibleEars(4, passed)).toEqual([0, 1, 2, 3]);
  });

  it("with more, shows the next four and the last four turned", () => {
    expect(visibleEars(10, 0)).toEqual([0, 1, 2, 3]);
    expect(visibleEars(10, 5)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(visibleEars(10, 10)).toEqual([6, 7, 8, 9]);
  });

  it("never puts two ears of one side in the same position", () => {
    for (let passed = 0; passed <= 10; passed++) {
      const ears = visibleEars(10, passed);
      for (const side of [
        ears.filter((i) => i < passed),
        ears.filter((i) => i >= passed),
      ])
        expect(new Set(side.map((i) => i % EAR_POSITIONS)).size).toBe(
          side.length,
        );
    }
  });
});
