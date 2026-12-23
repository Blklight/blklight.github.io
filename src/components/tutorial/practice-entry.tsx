"use client";

import { ArrowRight, Check, PencilRuler } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, type MouseEvent, type ReactNode, use } from "react";
import { Filed } from "@/components/notebook/filed";
import { Button } from "@/components/ui/button";
import { gradeOf } from "@/features/assessment/grade";
import { NOT_QUOTED } from "@/features/notes/anchor";
import { cn } from "@/lib/utils";
import type { PlayableExercise } from "@/types/api/exercises";
import { LevelMark, LevelRange } from "./exercise-level";
import { LABEL } from "./exercises-frame";

/** From the tutorial's reader, or its editor, to the blocks printed in the text. */
export const PracticeContext = createContext<{
  /** Undefined while they load. */
  exercises: PlayableExercise[] | undefined;
  /** The exercise open beside the text; null while the column is closed. */
  current: string | null;
  /** Null for the block that stands for all of them. */
  toggle: (
    exerciseId: string | null,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Set when they are worth a grade; the reader's own one once handed in. */
  assessment?: { percent: number | null };
} | null>(null);

export const exerciseText = (exercise: PlayableExercise) =>
  exercise.type === "quiz" ? exercise.data.question : exercise.data.prompt;

/** Stronger than any note paper: only exercises are printed on it. */
const EXERCISE_PAPER = { tab: "bg-orange-400", body: "bg-orange-300" };

/** The orange block: filed as the notebook's notes are, in the tutorial's own color. */
export function ExercisesFiled({
  tab,
  children,
}: {
  tab?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("exercises");
  return (
    <div
      {...NOT_QUOTED}
      className="not-prose my-5 text-left font-mono indent-0 hyphens-none"
    >
      <Filed
        color={EXERCISE_PAPER}
        tab={
          <>
            <PencilRuler aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate pr-1 font-bold">{tab ?? t("title")}</span>
          </>
        }
      >
        {children}
      </Filed>
    </div>
  );
}

/**
 * The way from the theory to its exercises, in the middle of the text: to one of them, or to all. Renders nothing
 * on a paper shown outside its tutorial's reader, for an exercise that is gone, nor for one question of an assessment,
 * which has a single block.
 */
export function PracticeBlock({ exerciseId }: { exerciseId: string | null }) {
  const t = useTranslations("exercises");
  const ta = useTranslations("assessment");
  const practice = use(PracticeContext);
  const exercises = practice?.exercises ?? [];
  const index = exercises.findIndex((e) => e.id === exerciseId);
  const exercise = exercises[index];
  if (!practice || (exerciseId ? !exercise : exercises.length === 0))
    return null;
  if (practice.assessment && exerciseId) return null;

  const open = exercise
    ? practice.current === exercise.id
    : practice.current !== null;
  const { assessment } = practice;
  const percent = assessment?.percent ?? null;
  const solved = assessment ? 0 : exercises.filter((e) => e.solved).length;
  const action = !assessment
    ? t("practice")
    : ta(percent === null ? "take" : "open");

  return (
    <ExercisesFiled
      tab={
        exercise
          ? `${t("goTo", { n: index + 1 })} · ${t(`types.${exercise.type}`)}`
          : assessment && ta("title")
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="line-clamp-3 text-pretty text-lg font-bold leading-snug">
            {exercise
              ? exerciseText(exercise)
              : !assessment
                ? t("endTitle")
                : percent === null
                  ? ta("worth")
                  : ta("yourGrade", { grade: gradeOf(percent), percent })}
          </div>
          <div
            className={cn(
              LABEL,
              "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5",
            )}
          >
            {exercise ? (
              <LevelMark level={exercise.level} />
            ) : (
              <>
                <span>
                  {solved > 0
                    ? t("solvedCount", { solved, total: exercises.length })
                    : (assessment ? ta : t)("count", {
                        count: exercises.length,
                      })}
                </span>
                <LevelRange levels={exercises.map((e) => e.level)} />
              </>
            )}
            {!assessment && exercise?.solved && (
              <span className="inline-flex items-center gap-1 font-bold">
                <Check aria-hidden className="size-3.5" />
                {t("solved")}
              </span>
            )}
          </div>
        </div>
        <Button
          aria-expanded={open}
          aria-label={
            exercise && `${action}: ${index + 1}, ${exerciseText(exercise)}`
          }
          onClick={(event) => practice.toggle(exerciseId, event)}
          className="relative h-8 shrink-0 justify-between gap-4 bg-dark px-3 text-xs after:absolute after:-inset-1.5 uppercase tracking-widest text-light hover:bg-dark/85"
        >
          {action}
          <ArrowRight
            aria-hidden
            className={cn(
              "transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </Button>
      </div>
    </ExercisesFiled>
  );
}
