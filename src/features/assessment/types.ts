import type { ExerciseLevel } from "@/types/api/exercises";

/** What to study again: a subject, with the questions missed in it. `topic` is null when the author gave none. */
export interface Improvement {
  topic: string | null;
  questions: { question: string; explanation: string | null }[];
}

/** One graded tutorial in someone's passport, by their best attempt. */
export interface GradedTutorial {
  documentId: string;
  title: string;
  author: { name: string; username: string } | null;
  /** Null once the tutorial can no longer be read. */
  href: string | null;
  percent: number;
  submittedAt: string;
  attempts: number;
  /** Only its owner gets these; a visitor sees the grade and the material. */
  own: {
    isPublic: boolean;
    levels: { level: ExerciseLevel; right: number; total: number }[];
    improve: Improvement[];
    /** When it can be taken again; null when it already can. */
    retryAt: string | null;
  } | null;
}
