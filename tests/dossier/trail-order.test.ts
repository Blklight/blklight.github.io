import { describe, expect, it } from "vitest";
import {
  flattenOrder,
  groupItems,
  moveItem,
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
});
