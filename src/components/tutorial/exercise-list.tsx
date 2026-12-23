"use client";

import {
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  FileInput,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type ExerciseBlock,
  exercisesOf,
  REST_BLOCK,
} from "@/features/tutorial/blocks";
import { cn } from "@/lib/utils";
import type { AuthorExercise, ExerciseInput } from "@/types/api/exercises";
import { LevelMark } from "./exercise-level";
import { ExercisePaper, LABEL } from "./exercises-frame";
import { exerciseText } from "./practice-entry";

const ICON = "shrink-0 text-muted-foreground hover:text-foreground";

/** What the author does to the blocks in the text. */
export interface BlockActions {
  /** Puts a block where the cursor is, or moves it there: a new one without a key, that may take an exercise. */
  onPlace: (key?: string, exerciseId?: string) => void;
  onUnplace: (key: string) => void;
  onRename: (key: string, title: string) => void;
  onOrder: (key: string, ids: string[]) => void;
  /** Null for none of them. */
  onMoveTo: (exerciseId: string, key: string | null) => void;
}

/** The author's exercises by block, as the text gives them, and last the ones in none. */
export function ExerciseList({
  exercises,
  blocks,
  graded = false,
  busy,
  onOpen,
  onAdd,
  onOrderRest,
  onDelete,
  ...actions
}: {
  /** In the text's order. */
  exercises: AuthorExercise[];
  /** The blocks in the text, in its order. */
  blocks: ExerciseBlock[];
  /** Worth a grade: readers get only the quizzes, numbered through. */
  graded?: boolean;
  busy: boolean;
  onOpen: (id: string) => void;
  /** Creates one in a block. */
  onAdd: (type: ExerciseInput["type"], key: string) => void;
  onOrderRest: (ids: string[]) => void;
  onDelete: (id: string) => void;
} & BlockActions) {
  const { onPlace, onUnplace, onRename, onOrder, onMoveTo } = actions;
  const te = useTranslations("exercises.editor");
  const groups = blocks.filter((b) => b.ids);
  const restPlaced = groups.length < blocks.length;
  const rest = exercisesOf(REST_BLOCK, exercises, blocks);
  const names = groups.map((b, i) => b.title || te("box", { n: i + 1 }));
  const quizzes = exercises.flatMap((e) => (e.type === "quiz" ? [e.id] : []));

  const rows = (block: ExerciseBlock) => {
    const items = exercisesOf(block, exercises, blocks);
    const swap = (i: number, dir: -1 | 1) => {
      const ids = items.map((e) => e.id);
      [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]];
      if (block.ids) onOrder(block.key, ids);
      else onOrderRest(ids);
    };
    return (
      items.length > 0 && (
        <ol className="divide-y divide-foreground/20 border-t border-foreground/20">
          {items.map((exercise, i) => {
            const title = exerciseText(exercise);
            const number = graded ? quizzes.indexOf(exercise.id) : i;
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
                    {number < 0 ? "—" : String(number + 1).padStart(2, "0")}
                  </span>
                  <Summary exercise={exercise} />
                </button>
                {/* Below the title when both do not fit, still on the right. */}
                <div className="ml-auto flex items-center gap-1 py-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className={ICON}
                          title={te("moveTo")}
                          aria-label={te("moveToNamed", { title })}
                        />
                      }
                    >
                      <ArrowRightLeft aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{te("moveTo")}</DropdownMenuLabel>
                        {groups.map(
                          ({ key }, n) =>
                            key !== block.key && (
                              <DropdownMenuItem
                                key={key}
                                onClick={() => onMoveTo(exercise.id, key)}
                              >
                                {names[n]}
                              </DropdownMenuItem>
                            ),
                        )}
                        {block.ids && (
                          <DropdownMenuItem
                            onClick={() => onMoveTo(exercise.id, null)}
                          >
                            {te("rest")}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => onPlace(undefined, exercise.id)}
                        >
                          {te("newBoxHere")}
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className={ICON}
                    aria-label={te("moveUp", { title })}
                    disabled={busy || i === 0}
                    onClick={() => swap(i, -1)}
                  >
                    <ChevronUp aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className={ICON}
                    aria-label={te("moveDown", { title })}
                    disabled={busy || i === items.length - 1}
                    onClick={() => swap(i, 1)}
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
                </div>
              </li>
            );
          })}
        </ol>
      )
    );
  };

  const add = (key: string, name?: string) => (
    <div className="flex flex-wrap items-center gap-2 border-t border-foreground/20 px-4 py-3">
      <span className={`${LABEL} mr-1`}>{te("add")}</span>
      {(["quiz", "practice"] as const).map((type) => {
        const label = te(type === "quiz" ? "addQuiz" : "addPractice");
        return (
          <Button
            key={type}
            variant="outline"
            size="sm"
            aria-label={name ? `${label}: ${name}` : undefined}
            onClick={() => onAdd(type, key)}
          >
            <Plus aria-hidden />
            {label}
          </Button>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
        <p className="min-w-0 flex-1 basis-56 text-xs text-muted-foreground">
          {te(graded ? "boxesHintGraded" : "boxesHint")}
        </p>
        <Button
          size="sm"
          title={te("placeHint")}
          onClick={() => onPlace()}
          className="font-medium"
        >
          <FileInput aria-hidden />
          {te("newBox")}
        </Button>
      </div>

      {groups.map((block, i) => (
        <Box key={block.key} name={names[i]}>
          <div className="flex items-center gap-1 bg-orange-300 py-2 pr-2 pl-4 text-dark">
            <input
              value={block.title}
              maxLength={60}
              aria-label={te("boxName", { n: i + 1 })}
              placeholder={te("boxPlaceholder", { n: i + 1 })}
              onChange={(e) => onRename(block.key, e.target.value)}
              className="h-8 min-w-0 flex-1 bg-transparent text-sm font-bold outline-none placeholder:font-normal placeholder:text-dark/75 focus-visible:underline"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              title={te("moveHint")}
              aria-label={te("movePlaced", { title: names[i] })}
              onClick={() => onPlace(block.key)}
              className="shrink-0 hover:bg-dark/10 hover:text-dark"
            >
              <FileInput aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              title={te("unplaceHint")}
              aria-label={te("unplaceNamed", { title: names[i] })}
              onClick={() => onUnplace(block.key)}
              className="shrink-0 hover:bg-dark/10 hover:text-dark"
            >
              <X aria-hidden />
            </Button>
          </div>
          {rows(block)}
          {add(block.key, names[i])}
        </Box>
      ))}

      <Box name={te("rest")}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 pr-2 pl-4">
          <p className="min-w-0 flex-1 basis-60 text-sm">
            <span className="block font-bold">{te("rest")}</span>
            <span className="text-xs text-muted-foreground">
              {te(
                exercises.length === 0
                  ? "empty"
                  : graded
                    ? "gradedBlockHint"
                    : restPlaced
                      ? "restPlacedHint"
                      : "restHint",
              )}
            </span>
          </p>
          {(graded ? quizzes : rest).length > 0 && (
            <Button
              variant={restPlaced ? "ghost" : "outline"}
              size="xs"
              title={te(restPlaced ? "moveHint" : "placeHint")}
              aria-label={te(restPlaced ? "movePlaced" : "placeNamed", {
                title: te("rest"),
              })}
              onClick={() => onPlace(REST_BLOCK.key)}
            >
              <FileInput aria-hidden />
              {te(restPlaced ? "placed" : "place")}
            </Button>
          )}
        </div>
        {rows(REST_BLOCK)}
        {add(REST_BLOCK.key)}
      </Box>
    </div>
  );
}

const Box = ({ name, children }: { name: string; children: ReactNode }) => (
  <section aria-label={name}>
    <ExercisePaper className="p-0 md:p-0">{children}</ExercisePaper>
  </section>
);

function Summary({ exercise }: { exercise: AuthorExercise }) {
  const t = useTranslations("exercises");
  return (
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium">
        {exerciseText(exercise)}
      </span>
      <span
        className={cn(LABEL, "flex flex-wrap gap-x-3 text-muted-foreground")}
      >
        <span>{t(`types.${exercise.type}`)}</span>
        <LevelMark level={exercise.level} />
      </span>
    </span>
  );
}
