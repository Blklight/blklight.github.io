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

/** One exercise on its sheet: an orange head with its number, and the part the reader works on. */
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
  const t = useTranslations("exercises");
  return (
    <article className="flex min-h-full flex-col border border-foreground bg-background">
      <header
        className={cn(
          typeTheme("tutorial").solid,
          "background-texture flex items-end justify-between gap-4 border-b border-foreground px-5 pt-6 pb-4 md:px-7",
        )}
      >
        <p
          aria-hidden
          className="font-pixel text-7xl leading-[0.8] tabular-nums"
        >
          {String(number).padStart(2, "0")}
          <span className="text-2xl">/{String(total).padStart(2, "0")}</span>
        </p>
        <p className="sr-only">{t("position", { n: number, total })}</p>
        <div className={cn(LABEL, "flex flex-col items-end gap-1.5")}>
          {exercise.solved && (
            <span className="mb-1 inline-flex -rotate-3 items-center gap-1 rounded-xs border-2 border-current px-1.5 py-0.5 font-bold">
              <Check aria-hidden className="size-3.5" />
              {t("solved")}
            </span>
          )}
          <span className="font-bold">{t(`types.${exercise.type}`)}</span>
          <LevelMark level={exercise.level} />
        </div>
      </header>
      <div className="flex-1 px-5 py-6 md:px-7 md:py-8">
        {exercise.type === "quiz" ? (
          <QuizExercise exercise={exercise} {...props} />
        ) : (
          <PracticeExercise exercise={exercise} {...props} />
        )}
      </div>
    </article>
  );
}
