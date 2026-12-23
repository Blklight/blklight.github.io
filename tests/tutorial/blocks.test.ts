import { describe, expect, it } from "vitest";
import {
  blocksInContent,
  type ExerciseBlock,
  exercisesOf,
  inTextOrder,
  needsRest,
  REST_BLOCK,
} from "@/features/tutorial/blocks";

const list = ["a", "b", "c", "d"].map((id) => ({ id }));
const block = (...ids: string[]): ExerciseBlock => ({
  key: ids.join(),
  ids,
  title: "",
});
const ids = (items: { id: string }[]) => items.map((e) => e.id).join("");

describe("the blocks of a tutorial's exercises", () => {
  it("reads groups, the older blocks of one exercise, and the one for the rest", () => {
    const node = (attrs: object) => ({ type: "exercises", attrs });
    expect(
      blocksInContent({
        content: [
          node({ blockId: "k", exerciseIds: ["c", "a"], title: "useState" }),
          { type: "paragraph" },
          node({ exerciseId: "b" }),
          node({ exerciseId: "b", exerciseIds: ["b", "d"] }),
          node({ blockId: "new", exerciseIds: [] }),
          node({ exerciseId: null }),
        ],
      }),
    ).toEqual([
      { key: "k", ids: ["c", "a"], title: "useState" },
      { key: "b", ids: ["b"], title: "" },
      { key: "b", ids: ["b", "d"], title: "" },
      { key: "new", ids: [], title: "" },
      REST_BLOCK,
    ]);
    expect(blocksInContent(null)).toEqual([]);
  });

  it("follows the text, then the author's list", () => {
    const blocks = [block("d", "b"), REST_BLOCK, block("gone")];
    expect(ids(inTextOrder(list, blocks))).toBe("dbac");
    expect(ids(exercisesOf(blocks[0], list, blocks))).toBe("db");
    expect(ids(exercisesOf(REST_BLOCK, list, blocks))).toBe("ac");
    expect(ids(inTextOrder(list, [block("a"), block("a")]))).toBe("abcd");
  });

  it("adds a block at the end only when something would have no way in", () => {
    expect(needsRest(list, [])).toBe(true);
    expect(needsRest(list, [block("a")])).toBe(true);
    expect(needsRest(list, [block("a"), REST_BLOCK])).toBe(false);
    const all = [block("a", "b"), block("c", "d")];
    expect(needsRest(list, all)).toBe(false);
    expect(needsRest(list, all, true)).toBe(true);
    expect(needsRest([], [], true)).toBe(false);
  });
});
