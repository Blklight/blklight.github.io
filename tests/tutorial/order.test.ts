import { describe, expect, it } from "vitest";
import {
  canSwap,
  inTextOrder,
  placedInContent,
} from "@/features/tutorial/order";

const quiz = (id: string) => ({ id, type: "quiz" as const });
const practice = (id: string) => ({ id, type: "practice" as const });
const list = [quiz("a"), practice("b"), quiz("c"), quiz("d")];
const ids = (...args: Parameters<typeof inTextOrder>) =>
  inTextOrder(...args).map((e) => e.id);

describe("the order of a tutorial's exercises", () => {
  it("follows the text, then the author's list", () => {
    expect(ids(list, ["d", null, "b", "gone"])).toEqual(["d", "b", "a", "c"]);
    expect(ids(list, [])).toEqual(["a", "b", "c", "d"]);
  });

  it("leaves the practices of a graded one for last, even in the text", () => {
    expect(ids(list, ["b", "d"], true)).toEqual(["d", "a", "c", "b"]);
  });

  it("reads the blocks from the saved text", () => {
    const block = (exerciseId: string | null) => ({
      type: "exercises",
      attrs: { exerciseId },
    });
    expect(
      placedInContent({
        content: [block("c"), { type: "paragraph" }, block(null), block("a")],
      }),
    ).toEqual(["c", "a"]);
    expect(placedInContent(null)).toEqual([]);
  });

  it("only lets the ones outside the text be moved by hand", () => {
    expect(canSwap(quiz("a"), quiz("c"), [])).toBe(true);
    expect(canSwap(quiz("a"), quiz("c"), ["c"])).toBe(false);
    expect(canSwap(quiz("a"), undefined, [])).toBe(false);
    expect(canSwap(quiz("a"), practice("b"), [], true)).toBe(false);
  });
});
