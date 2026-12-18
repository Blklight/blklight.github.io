"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AuthorExercise, ExerciseInput } from "@/types/api/exercises";
import { LevelMark } from "./exercise-level";
import { ExercisePaper, LABEL } from "./exercises-frame";

const ICON = "shrink-0 text-muted-foreground hover:text-foreground";

export const exerciseTitle = (exercise: ExerciseInput) =>
  exercise.type === "quiz" ? exercise.data.question : exercise.data.prompt;

/** The author's exercises, in the order readers get them. */
export function ExerciseList({
  exercises,
  busy,
  onOpen,
  onAdd,
  onMove,
  onDelete,
}: {
  exercises: AuthorExercise[];
  busy: boolean;
  onOpen: (id: string) => void;
  onAdd: (type: ExerciseInput["type"]) => void;
  onMove: (index: number, dir: -1 | 1) => void;
  onDelete: (id: string) => void;
}) {
  const t = useTranslations("exercises");
  const te = useTranslations("exercises.editor");
  return (
    <ExercisePaper className="p-0 md:p-0">
      {exercises.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">{te("empty")}</p>
      ) : (
        <ol className="divide-y divide-foreground/20">
          {exercises.map((exercise, i) => {
            const title = exerciseTitle(exercise);
            return (
              <li key={exercise.id} className="flex items-center gap-1 pr-2">
                <button
                  type="button"
                  aria-label={te("edit", { title })}
                  onClick={() => onOpen(exercise.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 px-4 py-3 text-left hover:bg-foreground/5"
                >
                  <span className="font-pixel text-2xl tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {title}
                    </span>
                    <span
                      className={`${LABEL} flex flex-wrap gap-x-3 text-muted-foreground`}
                    >
                      <span>{t(`types.${exercise.type}`)}</span>
                      <LevelMark level={exercise.level} />
                    </span>
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={ICON}
                  aria-label={te("moveUp", { title })}
                  disabled={busy || i === 0}
                  onClick={() => onMove(i, -1)}
                >
                  <ChevronUp aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={ICON}
                  aria-label={te("moveDown", { title })}
                  disabled={busy || i === exercises.length - 1}
                  onClick={() => onMove(i, 1)}
                >
                  <ChevronDown aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={ICON}
                  aria-label={te("delete", { title })}
                  disabled={busy}
                  onClick={() => onDelete(exercise.id)}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            );
          })}
        </ol>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-foreground p-4">
        <span className={`${LABEL} mr-1`}>{te("add")}</span>
        {(["quiz", "practice"] as const).map((type) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            onClick={() => onAdd(type)}
          >
            <Plus aria-hidden />
            {te(type === "quiz" ? "addQuiz" : "addPractice")}
          </Button>
        ))}
      </div>
    </ExercisePaper>
  );
}
