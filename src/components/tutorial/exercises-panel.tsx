"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  PlayableExercise,
  SubmitAnswerRequest,
  Verdict,
} from "@/types/api/exercises";
import { ACTION, ExerciseSheet } from "./exercise-sheet";
import { ExercisesFrame } from "./exercises-frame";

export const STEP =
  "h-11 px-4 font-mono text-xs uppercase tracking-widest sm:h-9";

/** One block of a tutorial's exercises for its reader, one at a time and in any order. */
export function ExercisesPanel({
  exercises,
  title,
  current,
  onGo,
  onSubmit,
  onClear,
  signInHref,
  onClose,
}: {
  exercises: PlayableExercise[];
  /** The name of the block they are in. */
  title?: string;
  /** The open exercise's id. */
  current: string | null;
  onGo: (id: string) => void;
  onSubmit: (id: string, answer: SubmitAnswerRequest) => Promise<Verdict>;
  onClear: (id: string) => Promise<unknown>;
  signInHref?: string;
  onClose: () => void;
}) {
  const t = useTranslations("exercises");
  // The list is asked again after opening and may come back without it.
  const index = Math.max(
    0,
    exercises.findIndex((e) => e.id === current),
  );
  const exercise = exercises[index];
  const solved = exercises.filter((e) => e.solved).length;
  // The next one still to solve, going round to the ones skipped before.
  const todo = [
    ...exercises.slice(index + 1),
    ...exercises.slice(0, index),
  ].find((e) => !e.solved);

  return (
    <ExercisesFrame
      title={title}
      asWritten={!!title}
      meta={t("solvedCount", { solved, total: exercises.length })}
      onClose={onClose}
      footer={
        <nav aria-label={t("title")} className="flex justify-between gap-3">
          <Button
            variant="outline"
            disabled={index === 0}
            onClick={() => onGo(exercises[index - 1].id)}
            className={STEP}
          >
            <ChevronLeft aria-hidden />
            {t("previous")}
          </Button>
          {/* Solved, the sheet itself has the way on. */}
          {index === exercises.length - 1 && !exercise.solved ? (
            <Button variant="outline" onClick={onClose} className={STEP}>
              {t("backToText")}
            </Button>
          ) : (
            <Button
              variant="outline"
              disabled={index === exercises.length - 1}
              onClick={() => onGo(exercises[index + 1].id)}
              className={STEP}
            >
              {t("next")}
              <ChevronRight aria-hidden />
            </Button>
          )}
        </nav>
      }
    >
      <ExerciseSheet
        key={exercise.id}
        exercise={exercise}
        number={index + 1}
        total={exercises.length}
        onSubmit={(answer) => onSubmit(exercise.id, answer)}
        onClear={() => onClear(exercise.id)}
        signInHref={signInHref}
        next={
          <>
            {!todo && (
              <p className="mb-3 text-sm font-semibold">{t("allSolved")}</p>
            )}
            <Button
              className={ACTION}
              onClick={() => (todo ? onGo(todo.id) : onClose())}
            >
              {t(todo ? "nextExercise" : "backToText")}
              <ArrowRight aria-hidden />
            </Button>
          </>
        }
      />
    </ExercisesFrame>
  );
}
