import type {
  AuthorExercise,
  ExerciseCode,
  ExerciseInput,
  ExerciseLevel,
  ExerciseSummary,
  PlayableExercise,
} from "@/types/api/exercises";

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;

/** An exercise as its form holds it; the fields of the other type just stay empty. */
export interface ExerciseDraft {
  type: ExerciseInput["type"];
  level: ExerciseLevel;
  /** The quiz's question or the practice's instructions. */
  text: string;
  /** What the question is about, to name what to improve in a graded tutorial. */
  topic: string;
  options: string[];
  correct: number;
  /** Why each option is right or wrong, in the order of `options`. */
  explanations: string[];
  code: ExerciseCode;
  /** A picture of the practice's expected result. */
  imageUrl: string;
  result: string;
}

export const emptyDraft = (type: ExerciseDraft["type"]): ExerciseDraft => ({
  type,
  level: "beginner",
  text: "",
  topic: "",
  options: ["", ""],
  correct: 0,
  explanations: ["", ""],
  code: { language: null, text: "" },
  imageUrl: "",
  result: "",
});

export function toDraft(exercise: AuthorExercise): ExerciseDraft {
  const base = { ...emptyDraft(exercise.type), level: exercise.level };
  const code = exercise.data.code ?? base.code;
  if (exercise.type === "quiz") {
    const { question, topic, options, correctIndex, explanations } =
      exercise.data;
    return {
      ...base,
      text: question,
      topic: topic ?? "",
      options,
      correct: correctIndex,
      // Quizzes from before explanations have none.
      explanations: options.map((_, i) => explanations?.[i] ?? ""),
      code,
    };
  }
  const { prompt, result, resultImageUrl } = exercise.data;
  return {
    ...base,
    text: prompt,
    code,
    result: result ?? "",
    imageUrl: resultImageUrl ?? "",
  };
}

const isImageUrl = (value: string) =>
  value === "" || /^https?:\/\/\S+$/.test(value);

export type DraftProblem =
  | "text"
  | "options"
  | "repeated"
  | "explanations"
  | "image";

/** The first thing that keeps the draft from being saved. */
export function draftProblem(draft: ExerciseDraft): DraftProblem | null {
  if (!draft.text.trim()) return "text";
  if (draft.type === "quiz") {
    const options = draft.options.map((o) => o.trim());
    if (options.some((o) => !o)) return "options";
    if (new Set(options).size < options.length) return "repeated";
    if (draft.explanations.some((e) => !e.trim())) return "explanations";
  }
  if (!isImageUrl(draft.imageUrl.trim())) return "image";
  return null;
}

export function toInput(draft: ExerciseDraft): ExerciseInput {
  // null, not a missing key: a PATCH has to be able to clear the field.
  const code = draft.code.text.trim() ? draft.code : null;
  const image = draft.imageUrl.trim() || null;
  if (draft.type === "quiz")
    return {
      type: "quiz",
      level: draft.level,
      data: {
        question: draft.text.trim(),
        topic: draft.topic.trim() || null,
        options: draft.options.map((o) => o.trim()),
        correctIndex: draft.correct,
        explanations: draft.explanations.map((e) => e.trim()),
        code,
      },
    };
  return {
    type: "practice",
    level: draft.level,
    data: {
      prompt: draft.text.trim(),
      code,
      result: draft.result.trim() || null,
      resultImageUrl: image,
    },
  };
}

export const addOption = (draft: ExerciseDraft): ExerciseDraft => ({
  ...draft,
  options: [...draft.options, ""],
  explanations: [...draft.explanations, ""],
});

/** The right answer follows its option when an earlier one goes; losing it falls back to the first. */
export function removeOption(
  draft: ExerciseDraft,
  index: number,
): ExerciseDraft {
  const { correct } = draft;
  return {
    ...draft,
    options: draft.options.filter((_, i) => i !== index),
    explanations: draft.explanations.filter((_, i) => i !== index),
    correct: index === correct ? 0 : index < correct ? correct - 1 : correct,
  };
}

/** The exercises a reader can do here (the API's run-code type has no screen). */
export const playable = (
  exercises: ExerciseSummary[] | undefined,
): PlayableExercise[] =>
  (exercises ?? []).filter((e): e is PlayableExercise => e.type !== "code");
