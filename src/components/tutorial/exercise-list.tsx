"use client";

import {
  Check,
  ChevronDown,
  ChevronUp,
  FileInput,
  Plus,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { canSwap } from "@/features/tutorial/order";
import { cn } from "@/lib/utils";
import type { AuthorExercise, ExerciseInput } from "@/types/api/exercises";
import { LevelMark } from "./exercise-level";
import { ExercisePaper, LABEL } from "./exercises-frame";
import { exerciseText } from "./practice-entry";

const ICON = "shrink-0 text-muted-foreground hover:text-foreground";

/** Puts a block in the text, where the cursor is; again, it moves there. */
function PlaceButton({
  placed,
  title,
  onClick,
}: {
  placed: boolean;
  title: string;
  onClick: () => void;
}) {
  const te = useTranslations("exercises.editor");
  return (
    <Button
      variant={placed ? "ghost" : "outline"}
      size="xs"
      title={te(placed ? "moveHint" : "placeHint")}
      aria-label={te(placed ? "movePlaced" : "placeNamed", { title })}
      onClick={onClick}
      className={cn(placed && "text-muted-foreground")}
    >
      {placed ? <Check aria-hidden /> : <FileInput aria-hidden />}
      {te(placed ? "placed" : "place")}
    </Button>
  );
}

/** The author's exercises, in the order readers get them. */
export function ExerciseList({
  exercises,
  busy,
  onOpen,
  onAdd,
  onMove,
  onDelete,
  placed,
  graded,
  onPlace,
}: {
  exercises: AuthorExercise[];
  busy: boolean;
  onOpen: (id: string) => void;
  onAdd: (type: ExerciseInput["type"]) => void;
  onMove: (index: number, dir: -1 | 1) => void;
  onDelete: (id: string) => void;
  placed: (string | null)[];
  graded?: boolean;
  onPlace: (id: string | null) => void;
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
            const title = exerciseText(exercise);
            return (
              <li
                key={exercise.id}
                className="flex flex-wrap items-center gap-1 pr-2"
              >
                <button
                  type="button"
                  aria-label={te("edit", { title })}
                  onClick={() => onOpen(exercise.id)}
                  className="flex min-w-0 flex-1 basis-56 cursor-pointer items-center gap-4 px-4 py-3 text-left hover:bg-foreground/5"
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
                {/* Below the title when both do not fit, still on the right. */}
                <div className="ml-auto flex items-center gap-1 py-1">
                  <PlaceButton
                    placed={placed.includes(exercise.id)}
                    title={title}
                    onClick={() => onPlace(exercise.id)}
                  />
                  {!placed.includes(exercise.id) && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className={ICON}
                        aria-label={te("moveUp", { title })}
                        disabled={
                          busy ||
                          !canSwap(exercise, exercises[i - 1], placed, graded)
                        }
                        onClick={() => onMove(i, -1)}
                      >
                        <ChevronUp aria-hidden />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className={ICON}
                        aria-label={te("moveDown", { title })}
                        disabled={
                          busy ||
                          !canSwap(exercise, exercises[i + 1], placed, graded)
                        }
                        onClick={() => onMove(i, 1)}
                      >
                        <ChevronDown aria-hidden />
                      </Button>
                    </>
                  )}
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
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {exercises.some((e) => placed.includes(e.id)) && (
        <p className="border-t border-foreground/20 px-4 py-3 text-xs text-muted-foreground">
          {te("orderHint")}
        </p>
      )}
      {exercises.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-foreground/20 py-3 pr-2 pl-4">
          <p className="min-w-0 flex-1 basis-60 text-sm">
            <span className="block font-medium">{te("allBlock")}</span>
            <span className="text-xs text-muted-foreground">
              {te(
                graded
                  ? "gradedBlockHint"
                  : placed.length > 0
                    ? "allBlockHint"
                    : "unplacedHint",
              )}
            </span>
          </p>
          <PlaceButton
            placed={placed.includes(null)}
            title={te("allBlock")}
            onClick={() => onPlace(null)}
          />
        </div>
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
