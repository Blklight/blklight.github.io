import { describe, expect, it } from "vitest";
import { notebookScene } from "@/components/ascii/notebook";

describe("notebookScene", () => {
  it.each([
    [87, 22],
    [60, 17],
    [31, 9],
  ])("fills %i by %i and ends where it starts", (cols, rows) => {
    const still = notebookScene(cols, rows, 0);
    for (const time of [0, 0.25, 0.5, 0.75, 1])
      for (const look of [0, -1, 1]) {
        const frame = notebookScene(cols, rows, time, [look, look]);
        const lines = [frame.solid, frame.soft].flatMap((s) => s.split("\n"));
        expect(lines).toHaveLength(rows * 2);
        expect(lines.every((line) => line.length === cols)).toBe(true);
      }
    expect(notebookScene(cols, rows, 0.5)).not.toEqual(still);
    expect(notebookScene(cols, rows, 0, [1, 0])).not.toEqual(still);
    expect(notebookScene(cols, rows, 1)).toEqual(still);
  });
});
