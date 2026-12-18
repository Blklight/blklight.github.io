"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { cn } from "@/lib/utils";
import { type ExerciseProps, SheetCode, SheetImage } from "./exercise-sheet";

/** A question with one right answer, checked by the API: the page never knows which one it is. */
export function QuizExercise({
  exercise,
  onSubmit,
  signInHref,
}: ExerciseProps<"quiz">) {
  const t = useTranslations("exercises");
  const { question, options, code, imageUrl } = exercise.data;
  const [picked, setPicked] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "right" | "failed">(
    "idle",
  );
  const right = state === "right";
  const wrong = picked !== null && tried.includes(picked);
  const locked = right || state === "sending";

  const submit = async () => {
    if (picked === null || locked) return;
    setState("sending");
    try {
      const correct = await onSubmit({ type: "quiz", answerIndex: picked });
      if (!correct) setTried((before) => [...before, picked]);
      setState(correct ? "right" : "idle");
    } catch {
      setState("failed");
    }
  };

  return (
    <Questionnaire
      shortcuts={right ? undefined : "letters"}
      items={[
        {
          name: exercise.id,
          required: true,
          choices: options.map((_, i) => ({
            value: String(i),
            disabled: locked && picked !== i,
          })),
        },
      ]}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <QuestionnaireItem name={exercise.id} required invalid={wrong}>
        <QuestionnaireTitle className="whitespace-pre-line text-lg leading-snug">
          {question}
        </QuestionnaireTitle>
        <SheetCode code={code} />
        <SheetImage src={imageUrl} alt={t("image")} />
        <QuestionnaireChoices className="gap-2">
          {options.map((option, i) => {
            const isRight = right && picked === i;
            const isWrong = tried.includes(i);
            return (
              <QuestionnaireChoice
                // biome-ignore lint/suspicious/noArrayIndexKey: the answer sent is the option's position
                key={i}
                value={String(i)}
                checked={picked === i}
                // The picked one stays enabled: a disabled answer counts as no answer.
                disabled={locked && picked !== i}
                onChange={() => {
                  setPicked(i);
                  setState("idle");
                }}
                className={cn(
                  "rounded-xs border-foreground/30 shadow-none data-checked:border-foreground data-invalid:border-foreground/30",
                  isWrong &&
                    "border-destructive text-muted-foreground data-checked:border-destructive data-invalid:border-destructive",
                  isRight &&
                    "border-emerald-600 bg-emerald-100 data-checked:border-emerald-600 data-checked:bg-emerald-100 dark:bg-emerald-400/15 dark:data-checked:bg-emerald-400/15",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  {option}
                  {isRight && (
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                  )}
                  {isWrong && (
                    <>
                      <X
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-destructive"
                      />
                      <span className="sr-only">({t("tried")})</span>
                    </>
                  )}
                </span>
              </QuestionnaireChoice>
            );
          })}
        </QuestionnaireChoices>
        <QuestionnaireError>
          {wrong ? t("wrong") : t("pick")}
        </QuestionnaireError>
      </QuestionnaireItem>
      <output
        className={cn(
          "font-semibold text-emerald-700 dark:text-emerald-300",
          !right && "sr-only",
        )}
      >
        {right && t("right")}
      </output>
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {t("error")}
        </p>
      )}
      {signInHref ? (
        <Button
          nativeButton={false}
          render={<Link href={signInHref} />}
          className="self-start"
        >
          {t("signInAnswer")}
        </Button>
      ) : (
        !right && (
          <QuestionnaireSubmit
            disabled={state === "sending"}
            className="self-start"
          >
            {state === "sending" ? t("answering") : t("answer")}
          </QuestionnaireSubmit>
        )
      )}
    </Questionnaire>
  );
}
