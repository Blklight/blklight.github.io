import { describe, expect, it } from "vitest";
import {
  flattenOrder,
  groupItems,
  moveItem,
  stepItem,
} from "@/features/dossier/trail-order";

const sections = [
  { id: "b", position: 2 },
  { id: "a", position: 1 },
];
const items = [
  { id: "c1", position: 3, sectionId: "a" },
  { id: "c2", position: 1, sectionId: "b" },
  { id: "c3", position: 2, sectionId: null },
  { id: "c4", position: 4, sectionId: "gone" },
];

describe("trail order", () => {
  const groups = groupItems(sections, items);

  it("groups by tab order, loose last, and keeps tabs together in the reading order", () => {
    expect(groups.map((g) => g.sectionId)).toEqual(["a", "b", null]);
    expect(flattenOrder(groups)).toEqual(["c1", "c2", "c3", "c4"]);
  });

  it("moves a item across tabs and within one", () => {
    const moved = moveItem(groups, "c3", "a", 0);
    expect(flattenOrder(moved)).toEqual(["c3", "c1", "c2", "c4"]);
    const down = moveItem(moved, "c3", "a", 5);
    expect(flattenOrder(down)).toEqual(["c1", "c3", "c2", "c4"]);
    expect(moveItem(groups, "nope", "a", 0)).toBe(groups);
  });

  it("steps along the reading order, into the next tab past an end", () => {
    const tabs = [
      { id: "a", position: 1 },
      { id: "b", position: 2 },
      { id: "c", position: 3 },
    ];
    const g = groupItems(tabs, [
      { id: "1", position: 1, sectionId: "a" },
      { id: "2", position: 2, sectionId: "a" },
      { id: "3", position: 3, sectionId: "c" },
    ]);
    expect(stepItem(g, "1", 1)).toEqual({ sectionId: "a", index: 1 });
    expect(stepItem(g, "2", 1)).toEqual({ sectionId: "b", index: 0 });
    expect(stepItem(g, "3", -1)).toEqual({ sectionId: "b", index: 0 });
    expect(stepItem(g, "1", -1)).toBeUndefined();
    expect(stepItem(g, "3", 1)).toBeUndefined();
  });
});
