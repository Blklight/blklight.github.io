import { describe, expect, it } from "vitest";
import { notebookScene } from "@/components/ascii/notebook";

describe("notebookScene", () => {
  it.each([
    [60, 17],
    [46, 16],
    [31, 9],
  ])("fills %i by %i and closes its page at every moment", (cols, rows) => {
    const still = notebookScene(cols, rows, 0);
    for (const turn of [0, 0.25, 0.5, 0.75, 1]) {
      const lines = notebookScene(cols, rows, turn).split("\n");
      expect(lines).toHaveLength(rows);
      expect(lines.every((line) => line.length === cols)).toBe(true);
      // Both covers keep their outer edge down to the last row.
      const last = lines.findLast((line) => line.trim())?.trim();
      expect(last).toMatch(/^\|.*\|$/);
    }
    expect(notebookScene(cols, rows, 0.5)).not.toBe(still);
    expect(notebookScene(cols, rows, 1)).toBe(still);
  });
});
