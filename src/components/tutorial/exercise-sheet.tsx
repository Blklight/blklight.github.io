"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { ClientCode } from "@/components/reader/client-code";
import { codeBlockOptions } from "@/features/documents/code-block-node";
import { cn } from "@/lib/utils";
import type {
  ExerciseCode,
  PlayableExercise,
  SubmitAnswerRequest,
  Verdict,
} from "@/types/api/exercises";
import { LevelMark } from "./exercise-level";
import { LABEL } from "./exercises-frame";
import { PracticeExercise } from "./practice-exercise";
import { QuizExercise } from "./quiz-exercise";

/** The sheet's one main action, in the same place before and after answering. */
export const ACTION =
  "h-12 w-full justify-between rounded-xs px-5 font-mono text-xs uppercase tracking-widest sm:w-auto sm:min-w-64";

export interface ExerciseProps<T extends PlayableExercise["type"]> {
  exercise: Extract<PlayableExercise, { type: T }>;
  /** Rejects when the answer could not be sent. */
  onSubmit: (answer: SubmitAnswerRequest) => Promise<Verdict>;
  /** Unmarks a practice done. Rejects when it could not be sent. */
  onClear: () => Promise<unknown>;
  /** Where a reader without a session goes to answer; undefined with one. */
  signInHref?: string;
  /** The way on, once this one is solved. */
  next?: ReactNode;
}

export function SheetCode({ code }: { code?: ExerciseCode | null }) {
  if (!code?.text) return null;
  return (
    <div className="[&>*]:my-0">
      <ClientCode
        code={code.text}
        language={code.language}
        options={codeBlockOptions(undefined)}
      />
    </div>
  );
}

/** Takes the place of the button that was just used, so the keyboard goes on from here. */
export function WayOn({
  focus,
  children,
}: {
  focus: boolean;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (focus) root.current?.querySelector("button")?.focus();
  }, [focus]);
  return (
    <div ref={root} className="[&_button]:scroll-mb-8">
      {children}
    </div>
  );
}

/** The sheet: a slim orange head with its number, and the part the reader works on. */
export function Sheet({
  number,
  total,
  type,
  level,
  solved,
  children,
}: Pick<PlayableExercise, "type" | "level" | "solved"> & {
  number: number;
  total: number;
  children: ReactNode;
}) {
  const t = useTranslations("exercises");
  return (
    <article className="flex min-h-full flex-col border border-foreground bg-background">
      <header
        className={cn(
          typeTheme("tutorial").solid,
          LABEL,
          "background-texture flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-foreground px-5 py-2 md:px-7",
        )}
      >
        <span aria-hidden className="font-pixel text-xl tabular-nums">
          {number}/{total}
        </span>
        <span className="sr-only">{t("position", { n: number, total })}</span>
        <span className="font-bold">{t(`types.${type}`)}</span>
        <LevelMark level={level} />
        {solved && (
          <span className="ml-auto inline-flex items-center gap-1 font-bold">
            <Check aria-hidden className="size-3.5" />
            {t("solved")}
          </span>
        )}
      </header>
      <div className="flex-1 px-5 py-6 md:px-7 md:py-8">{children}</div>
    </article>
  );
}

/** One exercise on its sheet. */
export function ExerciseSheet({
  exercise,
  number,
  total,
  ...props
}: {
  exercise: PlayableExercise;
  number: number;
  total: number;
} & Omit<ExerciseProps<"quiz">, "exercise">) {
  return (
    <Sheet
      number={number}
      total={total}
      type={exercise.type}
      level={exercise.level}
      solved={exercise.solved}
    >
      {exercise.type === "quiz" ? (
        <QuizExercise exercise={exercise} {...props} />
      ) : (
        <PracticeExercise exercise={exercise} {...props} />
      )}
    </Sheet>
  );
}
