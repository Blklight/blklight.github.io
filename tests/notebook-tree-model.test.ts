import { describe, expect, it } from "vitest";
import {
  childrenOf,
  moveNode,
  removeBranch,
} from "@/features/notebook/tree-model";

const nodes = [
  { id: "a", title: "A", parentId: null },
  { id: "a1", title: "A1", parentId: "a" },
  { id: "a1x", title: "A1x", parentId: "a1" },
  { id: "b", title: "B", parentId: null },
];
const ids = (list: { id: string }[]) => list.map((n) => n.id);

describe("notebook tree model", () => {
  it("reorders among siblings", () => {
    expect(ids(childrenOf(moveNode(nodes, "b", "a", "before"), null))).toEqual([
      "b",
      "a",
    ]);
    expect(ids(childrenOf(moveNode(nodes, "a", "b", "after"), null))).toEqual([
      "b",
      "a",
    ]);
  });

  it("nests inside a page as its last child", () => {
    const moved = moveNode(nodes, "b", "a", "inside");
    expect(ids(childrenOf(moved, "a"))).toEqual(["a1", "b"]);
  });

  it("moves to another level next to the target", () => {
    const moved = moveNode(nodes, "b", "a1x", "after");
    expect(moved.find((n) => n.id === "b")?.parentId).toBe("a1");
  });

  it("refuses to drop a page into itself or its descendants", () => {
    expect(moveNode(nodes, "a", "a", "inside")).toBe(nodes);
    expect(moveNode(nodes, "a", "a1x", "inside")).toBe(nodes);
    expect(moveNode(nodes, "a", "a1", "before")).toBe(nodes);
  });

  it("removes a page with its whole branch", () => {
    expect(ids(removeBranch(nodes, "a"))).toEqual(["b"]);
  });
});
