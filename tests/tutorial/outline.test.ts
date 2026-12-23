import { describe, expect, it } from "vitest";
import { tutorialOutline } from "@/features/tutorial/outline";
import type { ExerciseSummary } from "@/types/api/exercises";

const quiz = (id: string): ExerciseSummary => ({
  id,
  level: "beginner",
  type: "quiz",
  data: { question: id, options: ["a", "b"] },
});
const heading = (level: number, text: string) => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text }],
});
const box = (blockId: string, exerciseIds: string[], title = "") => ({
  type: "exercises",
  attrs: { blockId, exerciseIds, title },
});
const doc = (...content: unknown[]) => ({ type: "doc", content });
const lines = (...args: Parameters<typeof tutorialOutline>) =>
  tutorialOutline(...args).map((e) => [e.id, e.level, e.text, e.kind]);

describe("tutorialOutline", () => {
  it("files each block under the heading it follows, and the loose exercises last", () => {
    const content = doc(
      heading(2, "Estado"),
      box("a", ["q1"], "useState"),
      heading(2, "Estado"),
      box("b", ["q2"]),
    );
    expect(lines(content, [quiz("q1"), quiz("q2"), quiz("q3")])).toEqual([
      ["estado", 2, "Estado", undefined],
      ["exercises-a", 3, "useState", "exercises"],
      ["estado-2", 2, "Estado", undefined],
      ["exercises-b", 3, "", "exercises"],
      ["exercises-rest", 2, "", "exercises"],
    ]);
  });

  it("leaves out blocks whose exercises are gone, and repeated ones", () => {
    const content = doc(box("a", ["q1"]), box("a", ["q1"]), box("b", ["gone"]));
    expect(lines(content, [quiz("q1")]).map(([id]) => id)).toEqual([
      "exercises-a",
    ]);
    expect(tutorialOutline(content, undefined)).toEqual([]);
  });

  it("has a single line for an assessment, where the reader prints it", () => {
    const boxes = [heading(1, "Tema"), box("a", ["q1"], "useState")];
    const last = ["exercises-rest", 1, "", "assessment"];
    expect(lines(doc(...boxes), [quiz("q1")], true)).toEqual([
      ["tema", 1, "Tema", undefined],
      last,
    ]);
    expect(
      lines(doc({ type: "exercises" }, ...boxes), [quiz("q1")], true)[0],
    ).toEqual(last);
  });
});
