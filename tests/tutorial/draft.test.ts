import { describe, expect, it } from "vitest";
import {
  draftProblem,
  emptyDraft,
  playable,
  removeOption,
  toDraft,
  toInput,
} from "@/features/tutorial/draft";

const quiz = {
  ...emptyDraft("quiz"),
  text: "Qual?",
  topic: "Efeitos",
  options: ["a", "b", "c"],
  correct: 2,
  explanations: ["x", "y", "z"],
};

describe("exercise draft", () => {
  it("names what keeps it from being saved", () => {
    expect(draftProblem(quiz)).toBeNull();
    expect(draftProblem({ ...quiz, text: "  " })).toBe("text");
    expect(draftProblem({ ...quiz, options: ["a", " "] })).toBe("options");
    expect(draftProblem({ ...quiz, options: ["a", "a "] })).toBe("repeated");
    expect(draftProblem({ ...quiz, explanations: ["x", "", "z"] })).toBe(
      "explanations",
    );
    expect(
      draftProblem({
        ...emptyDraft("practice"),
        text: "Faça",
        imageUrl: "javascript:x",
      }),
    ).toBe("image");
  });

  it("keeps the right answer on its option when another one goes", () => {
    expect(removeOption(quiz, 0)).toMatchObject({
      options: ["b", "c"],
      explanations: ["y", "z"],
      correct: 1,
    });
    expect(removeOption({ ...quiz, correct: 0 }, 2).correct).toBe(0);
    expect(removeOption(quiz, 2).correct).toBe(0);
  });

  it("survives the trip to the API and back, clearing empty fields with null", () => {
    const practice = {
      ...emptyDraft("practice"),
      level: "advanced" as const,
      text: "Faça",
      code: { language: "tsx", text: "x" },
      result: "ok",
    };
    expect(toInput(practice).data).toMatchObject({ resultImageUrl: null });
    expect(toDraft({ id: "1", ...toInput(practice) })).toEqual(practice);
    expect(toDraft({ id: "1", ...toInput(quiz) })).toEqual(quiz);
  });

  it("leaves out exercises without a screen", () => {
    const code = {
      id: "c",
      type: "code" as const,
      level: "beginner" as const,
      data: { prompt: "p", language: "javascript" as const, initialCode: "" },
    };
    expect(playable([code])).toEqual([]);
    expect(playable(undefined)).toEqual([]);
  });
});
