"use client";

import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  PlayableExercise,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import { ExerciseSheet } from "./exercise-sheet";
import { ExercisesFrame } from "./exercises-frame";

/** A tutorial's exercises for its reader, one at a time and in any order. */
export function ExercisesPanel({
  exercises,
  onSubmit,
  signInHref,
  onClose,
}: {
  exercises: PlayableExercise[];
  onSubmit: (id: string, answer: SubmitAnswerRequest) => Promise<boolean>;
  signInHref?: string;
  onClose: () => void;
}) {
  const t = useTranslations("exercises");
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      exercises.findIndex((e) => !e.solved),
    ),
  );
  // The list is asked again after opening and may come back shorter.
  const index = Math.min(current, exercises.length - 1);
  const exercise = exercises[index];
  const solved = exercises.filter((e) => e.solved).length;

  return (
    <ExercisesFrame
      meta={t("solvedCount", { solved, total: exercises.length })}
      onClose={onClose}
      footer={
        <nav
          aria-label={t("title")}
          className="flex items-center justify-between gap-2"
        >
          <Button
            variant="ghost"
            disabled={index === 0}
            onClick={() => setCurrent(index - 1)}
          >
            <ChevronLeft aria-hidden />
            {t("previous")}
          </Button>
          <ol className="flex min-w-0 flex-wrap justify-center gap-1">
            {exercises.map((e, i) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-label={t(e.solved ? "goToSolved" : "goTo", { n: i + 1 })}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    "grid size-7 cursor-pointer place-items-center border border-foreground/40 font-mono text-xs hover:border-foreground",
                    e.solved && typeTheme("tutorial").solid,
                    i === index &&
                      "border-foreground outline-2 outline-offset-1 outline-foreground",
                  )}
                >
                  {e.solved ? (
                    <Check aria-hidden className="size-3.5" />
                  ) : (
                    i + 1
                  )}
                </button>
              </li>
            ))}
          </ol>
          <Button
            variant="ghost"
            disabled={index === exercises.length - 1}
            onClick={() => setCurrent(index + 1)}
          >
            {t("next")}
            <ChevronRight aria-hidden />
          </Button>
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
      />
    </ExercisesFrame>
  );
}
