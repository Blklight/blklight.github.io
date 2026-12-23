"use client";

import { ArrowRight, Check, PencilRuler } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, type MouseEvent, type ReactNode, use } from "react";
import { Filed } from "@/components/notebook/filed";
import { Button } from "@/components/ui/button";
import { gradeOf } from "@/features/assessment/grade";
import { NOT_QUOTED } from "@/features/notes/anchor";
import {
  blockAnchor,
  type ExerciseBlock,
  exercisesOf,
  needsRest,
  REST_BLOCK,
} from "@/features/tutorial/blocks";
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
  /** The blocks in the text, in its order. */
  blocks: ExerciseBlock[];
  toggle: (block: ExerciseBlock, event: MouseEvent<HTMLButtonElement>) => void;
  /** Set when they are worth a grade; the reader's own one once handed in. */
  assessment?: { percent: number | null };
} | null>(null);

export const exerciseText = (exercise: PlayableExercise) =>
  exercise.type === "quiz" ? exercise.data.question : exercise.data.prompt;

/** Stronger than any note paper: only exercises are printed on it. */
const EXERCISE_PAPER = { tab: "bg-orange-400", body: "bg-orange-300" };

/** A block's name as its author wrote it: "useState" is not "USESTATE". */
export const blockTab = ({ title }: ExerciseBlock) =>
  title ? <span className="normal-case">{title}</span> : undefined;

/** The orange block: filed as the notebook's notes are, in the tutorial's own color. */
export function ExercisesFiled({
  id,
  tab,
  children,
}: {
  /** Where the contents lead to. */
  id?: string;
  tab?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("exercises");
  return (
    <div
      {...NOT_QUOTED}
      id={id}
      className="not-prose my-5 scroll-mt-4 text-left font-mono indent-0 hyphens-none"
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

/** After the text, the way to the exercises that no block in it leads to. */
export function PracticeEnd() {
  const practice = use(PracticeContext);
  return practice?.exercises &&
    needsRest(practice.exercises, practice.blocks, !!practice.assessment) ? (
    <PracticeBlock block={REST_BLOCK} />
  ) : null;
}

/**
 * The way from the theory to its exercises, in the middle of the text: only to the ones of this block. Renders nothing
 * on a paper shown outside its tutorial's reader, nor when they are all gone. An assessment is a single block, the
 * one for the rest: there, it stands for every question.
 */
export function PracticeBlock({ block }: { block: ExerciseBlock }) {
  const t = useTranslations("exercises");
  const ta = useTranslations("assessment");
  const practice = use(PracticeContext);
  if (!practice?.exercises) return null;
  const { assessment, blocks, current } = practice;
  if (assessment && block.ids) return null;
  const exercises = assessment
    ? practice.exercises
    : exercisesOf(block, practice.exercises, blocks);
  if (exercises.length === 0) return null;

  const single = block.ids && exercises.length === 1 ? exercises[0] : null;
  const open = exercises.some((e) => e.id === current);
  const percent = assessment?.percent ?? null;
  const solved = assessment ? 0 : exercises.filter((e) => e.solved).length;
  const action = !assessment
    ? t("practice")
    : ta(percent === null ? "take" : "open");
  const heading = assessment
    ? percent === null
      ? ta("worth")
      : ta("yourGrade", { grade: gradeOf(percent), percent })
    : single
      ? exerciseText(single)
      : t(
          block.ids
            ? "blockTitle"
            : blocks.some((b) => b.ids)
              ? "restTitle"
              : "endTitle",
        );

  return (
    <ExercisesFiled
      id={blockAnchor(block)}
      tab={assessment ? ta("title") : blockTab(block)}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="line-clamp-3 text-pretty text-lg font-bold leading-snug">
            {heading}
          </div>
          <div
            className={cn(
              LABEL,
              "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5",
            )}
          >
            {single ? (
              <>
                <LevelMark level={single.level} />
                {single.solved && (
                  <span className="inline-flex items-center gap-1 font-bold">
                    <Check aria-hidden className="size-3.5" />
                    {t("solved")}
                  </span>
                )}
              </>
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
          </div>
        </div>
        <Button
          aria-expanded={open}
          aria-label={
            block.ids ? `${action}: ${block.title || heading}` : undefined
          }
          onClick={(event) => practice.toggle(block, event)}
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
