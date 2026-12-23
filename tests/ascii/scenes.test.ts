import { describe, expect, it } from "vitest";
import { contractScene } from "@/components/ascii/contract";
import { notebookScene } from "@/components/ascii/notebook";
import { quillScene } from "@/components/ascii/quill";
import { receiptScene } from "@/components/ascii/receipt";

describe.each([
  ["notebook", notebookScene],
  ["quill", quillScene],
  ["receipt", receiptScene],
  ["contract", contractScene],
])("the %s scene", (_, scene) => {
  it.each([
    [87, 22],
    [60, 17],
    [31, 12],
  ])("fills %i by %i and ends where it starts", (cols, rows) => {
    const still = scene(cols, rows, 0);
    expect(still.solid.trim()).not.toBe("");
    for (const time of [0, 0.1, 0.3, 0.5, 0.75, 0.9, 1])
      for (const look of [0, -1, 1]) {
        const frame = scene(cols, rows, time, [look, look]);
        const lines = [frame.solid, frame.soft].flatMap((s) => s.split("\n"));
        expect(lines).toHaveLength(rows * 2);
        expect(lines.every((line) => line.length === cols)).toBe(true);
      }
    expect(scene(cols, rows, 0.5)).not.toEqual(still);
    expect(scene(cols, rows, 0, [1, 0])).not.toEqual(still);
    expect(scene(cols, rows, 1)).toEqual(still);
  });
});
