"use client";

import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  PlayableExercise,
  SubmitAnswerRequest,
  Verdict,
} from "@/types/api/exercises";
import { ACTION, ExerciseSheet } from "./exercise-sheet";
import { ExercisesFrame } from "./exercises-frame";

const STEP =
  "flex min-h-11 cursor-pointer items-center justify-center gap-1 bg-background px-3 font-mono text-xs transition-colors hover:bg-foreground/10 focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:pointer-events-none disabled:text-muted-foreground/60";

/** A tutorial's exercises for its reader, one at a time and in any order. */
export function ExercisesPanel({
  exercises,
  current,
  onGo,
  onSubmit,
  signInHref,
  onClose,
}: {
  exercises: PlayableExercise[];
  /** The open exercise's id. */
  current: string | null;
  onGo: (id: string) => void;
  onSubmit: (id: string, answer: SubmitAnswerRequest) => Promise<Verdict>;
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
      meta={t("solvedCount", { solved, total: exercises.length })}
      onClose={onClose}
      footer={
        <nav
          aria-label={t("title")}
          className="flex items-stretch gap-px border border-foreground bg-foreground"
        >
          <button
            type="button"
            aria-label={t("previous")}
            disabled={index === 0}
            onClick={() => onGo(exercises[index - 1].id)}
            className={STEP}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <ol className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fit,minmax(2.25rem,1fr))] gap-px">
            {exercises.map((e, i) => (
              <li key={e.id} className="grid">
                <button
                  type="button"
                  aria-label={t(e.solved ? "goToSolved" : "goTo", { n: i + 1 })}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => onGo(e.id)}
                  className={cn(
                    STEP,
                    "px-1 tabular-nums",
                    e.solved &&
                      cn(typeTheme("tutorial").solid, "hover:bg-orange-300"),
                    i === index &&
                      "bg-foreground font-bold text-background hover:bg-foreground",
                  )}
                >
                  {i + 1}
                  {e.solved && <Check aria-hidden className="size-3.5" />}
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            aria-label={t("next")}
            disabled={index === exercises.length - 1}
            onClick={() => onGo(exercises[index + 1].id)}
            className={STEP}
          >
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </nav>
      }
    >
      <ExerciseSheet
        key={exercise.id}
        exercise={exercise}
        number={index + 1}
        total={exercises.length}
        onSubmit={(answer) => onSubmit(exercise.id, answer)}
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
