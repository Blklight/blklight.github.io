"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { ClientCode } from "@/components/reader/client-code";
import { codeBlockOptions } from "@/features/documents/code-block-node";
import { cn } from "@/lib/utils";
import type {
  ExerciseCode,
  PlayableExercise,
  SubmitAnswerRequest,
} from "@/types/api/exercises";
import { LevelMark } from "./exercise-level";
import { ExercisePaper, LABEL } from "./exercises-frame";
import { PracticeExercise } from "./practice-exercise";
import { QuizExercise } from "./quiz-exercise";

export interface ExerciseProps<T extends PlayableExercise["type"]> {
  exercise: Extract<PlayableExercise, { type: T }>;
  /** Resolves to whether the answer is right; rejects when it could not be sent. */
  onSubmit: (answer: SubmitAnswerRequest) => Promise<boolean>;
  /** Where a reader without a session goes to answer; undefined with one. */
  signInHref?: string;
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

export function SheetImage({ src, alt }: { src?: string | null; alt: string }) {
  if (!src) return null;
  return (
    // biome-ignore lint/performance/noImgElement: the author's own address, from any host
    <img src={src} alt={alt} className="max-h-96 w-full object-contain" />
  );
}

/** One exercise on its paper: number, kind and the part the reader works on. */
export function ExerciseSheet({
  exercise,
  number,
  total,
  onSubmit,
  signInHref,
}: {
  exercise: PlayableExercise;
  number: number;
  total: number;
} & Pick<ExerciseProps<"quiz">, "onSubmit" | "signInHref">) {
  const t = useTranslations("exercises");
  return (
    <ExercisePaper>
      <div className="mb-5 flex items-end justify-between gap-3 border-b border-foreground pb-3">
        <p
          aria-hidden
          className="font-pixel text-5xl leading-none tabular-nums"
        >
          {String(number).padStart(2, "0")}
          <span className="text-xl text-muted-foreground">
            /{String(total).padStart(2, "0")}
          </span>
        </p>
        <p className="sr-only">{t("position", { n: number, total })}</p>
        <p
          className={cn(
            LABEL,
            "flex flex-wrap items-center justify-end gap-x-3 gap-y-1",
          )}
        >
          {exercise.solved && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <Check aria-hidden className="size-3.5" />
              {t("solved")}
            </span>
          )}
          <LevelMark level={exercise.level} />
          <span>{t(`types.${exercise.type}`)}</span>
        </p>
      </div>
      {exercise.type === "quiz" ? (
        <QuizExercise
          exercise={exercise}
          onSubmit={onSubmit}
          signInHref={signInHref}
        />
      ) : (
        <PracticeExercise
          exercise={exercise}
          onSubmit={onSubmit}
          signInHref={signInHref}
        />
      )}
    </ExercisePaper>
  );
}
