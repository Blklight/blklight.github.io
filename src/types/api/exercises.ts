import type { SupportedLanguage } from "./base";

// =============================================================================
// TUTORIAL EXERCISE TYPES
// =============================================================================

/** From the easiest up. */
export const EXERCISE_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
] as const;
export type ExerciseLevel = (typeof EXERCISE_LEVELS)[number];

/** Code shown in an exercise, to read and copy. */
export interface ExerciseCode {
  language: string | null;
  text: string;
}

export interface QuizData {
  question: string;
  options: string[];
  /** What it is about. */
  topic?: string | null;
  code?: ExerciseCode | null;
  /** Only once solved, or for the author. */
  correctIndex?: number;
  /** Why each option is right or wrong; comes along with `correctIndex`. */
  explanations?: string[];
}

/** Something to do outside the page; the reader compares it with the expected result. */
export interface PracticeData {
  prompt: string;
  code?: ExerciseCode | null;
  result?: string | null;
  resultImageUrl?: string | null;
}

/** Code the API runs and checks. The front has no screen for it yet. */
export interface CodeRunData {
  prompt: string;
  language: SupportedLanguage;
  initialCode: string;
}

/** What a reader gets: a quiz's answers come along only after it is solved. */
export type ExerciseSummary = {
  id: string;
  level: ExerciseLevel;
  /** Solved by whoever asked; absent from the public, session-less read. */
  solved?: boolean;
} & (
  | { type: "quiz"; data: QuizData }
  | { type: "practice"; data: PracticeData }
  | { type: "code"; data: CodeRunData }
);

/** Exercises the front shows. */
export type PlayableExercise = Extract<
  ExerciseSummary,
  { type: "quiz" | "practice" }
>;

/** POST /api/v1/documents/:id/exercises and PATCH /api/v1/exercises/:id */
export type ExerciseInput = { level: ExerciseLevel } & (
  | {
      type: "quiz";
      data: QuizData & { correctIndex: number; explanations: string[] };
    }
  | { type: "practice"; data: PracticeData }
);

/** What the author gets, right answer included. */
export type AuthorExercise = ExerciseInput & { id: string; solved?: boolean };

/** What the reader is told about an answer. */
export type Verdict = Pick<SubmissionResult, "isCorrect" | "explanation">;

/** POST /api/v1/exercises/:id/submit */
export type SubmitAnswerRequest =
  | { type: "quiz"; answerIndex: number }
  | { type: "practice" };

export interface SubmissionResult {
  isCorrect: boolean;
  attemptsCount: number;
  /** Quizzes: why the chosen option is right or wrong. */
  explanation?: string | null;
}
