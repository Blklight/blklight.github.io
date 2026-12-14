import type { ExerciseType, SupportedLanguage } from "./base";

// =============================================================================
// TUTORIAL EXERCISE TYPES
// =============================================================================

/**
 * Code exercise data (for authors)
 */
export interface CodeExerciseData {
  type: "code";
  prompt: string;
  language: SupportedLanguage;
  initialCode: string;
  expectedOutput: string;
}

/**
 * Quiz exercise data (for authors)
 */
export interface QuizExerciseData {
  type: "quiz";
  question: string;
  options: string[];
  correctIndex: number;
}

/**
 * Code exercise data for readers (excludes expectedOutput)
 */
export interface CodeExerciseDataSummary {
  type: "code";
  prompt: string;
  language: SupportedLanguage;
  initialCode: string;
}

/**
 * Quiz exercise data for readers (excludes correctIndex)
 */
export interface QuizExerciseDataSummary {
  type: "quiz";
  question: string;
  options: string[];
}

/**
 * Combined exercise data for readers
 * Note: correct_index and expected_output are NEVER returned to readers
 */
export type ExerciseDataSummaryCombined =
  | CodeExerciseDataSummary
  | QuizExerciseDataSummary;

/**
 * Exercise entity
 */
export interface Exercise {
  id: string;
  documentId: string;
  type: ExerciseType;
  data: CodeExerciseData | QuizExerciseData;
  createdAt: string;
  updatedAt: string;
}

/**
 * Exercise for readers (safe data)
 */
export interface ExerciseSummary {
  id: string;
  type: ExerciseType;
  data: ExerciseDataSummaryCombined;
}

/**
 * POST /api/v1/documents/:id/exercises
 */
export interface CreateExerciseRequest {
  type: "code";
  data: CodeExerciseData;
}

/**
 * PATCH /api/v1/exercises/:id
 */
export interface UpdateExerciseRequest {
  type: "code";
  data: Partial<CodeExerciseData>;
}

/**
 * Code submission
 */
export interface CodeSubmission {
  type: "code";
  code: string;
}

/**
 * Quiz submission
 */
export interface QuizSubmission {
  type: "quiz";
  answerIndex: number;
}

/**
 * Submit answer request
 */
export type SubmitAnswerRequest = CodeSubmission | QuizSubmission;

/**
 * Submission attempt result
 */
export interface AttemptResult {
  isCorrect: boolean;
  submittedAt: string;
  codeSubmitted: string | null;
}

/**
 * Submission result
 */
export interface SubmissionResult {
  isCorrect: boolean;
  attempts: AttemptResult[];
}
