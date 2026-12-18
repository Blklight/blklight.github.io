"use client";

import { ArrowRight, Check, X } from "lucide-react";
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
import type { Verdict } from "@/types/api/exercises";
import { ACTION, type ExerciseProps, SheetCode, WayOn } from "./exercise-sheet";

/**
 * A question with one right answer, checked by the API: the page only learns which one it is after it is found.
 * Each answer stays marked, with why it is right or wrong under it.
 */
export function QuizExercise({
  exercise,
  onSubmit,
  signInHref,
  next,
}: ExerciseProps<"quiz">) {
  const t = useTranslations("exercises");
  const { question, options, code, correctIndex, explanations } = exercise.data;
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, Verdict>>({});
  const [last, setLast] = useState<number | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");

  const verdictOf = (i: number): Verdict | undefined =>
    answers[i] ??
    (exercise.solved && i === correctIndex
      ? { isCorrect: true, explanation: explanations?.[i] }
      : undefined);
  const answeredRight = Object.values(answers).some((a) => a.isCorrect);
  const right = options.some((_, i) => verdictOf(i)?.isCorrect);
  const checked = picked ?? (right ? (correctIndex ?? null) : null);
  const locked = right || state === "sending";
  const tried = picked !== null && !!verdictOf(picked);

  const submit = async () => {
    if (picked === null || locked || tried) return;
    setState("sending");
    try {
      const verdict = await onSubmit({ type: "quiz", answerIndex: picked });
      setAnswers((before) => ({ ...before, [picked]: verdict }));
      setLast(picked);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  const lead = (verdict: Verdict) => t(verdict.isCorrect ? "right" : "wrong");
  const said = last === null ? undefined : answers[last];

  return (
    <Questionnaire
      shortcuts={right ? undefined : "letters"}
      items={[
        {
          name: exercise.id,
          required: true,
          choices: options.map((_, i) => ({
            value: String(i),
            disabled: locked && checked !== i,
          })),
        },
      ]}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <QuestionnaireItem name={exercise.id} required className="gap-6">
        <QuestionnaireTitle className="whitespace-pre-line text-xl font-bold leading-snug tracking-tight md:text-2xl md:leading-snug">
          {question}
        </QuestionnaireTitle>
        <SheetCode code={code} />
        <QuestionnaireChoices className="gap-0 divide-y divide-foreground border border-foreground">
          {options.map((option, i) => {
            const verdict = verdictOf(i);
            const isRight = verdict?.isCorrect === true;
            const isWrong = verdict?.isCorrect === false;
            return (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: the answer sent is the option's position
                key={i}
                className={cn(
                  isRight && "bg-emerald-100 dark:bg-emerald-400/15",
                  isWrong && "bg-destructive/8",
                )}
              >
                <QuestionnaireChoice
                  value={String(i)}
                  checked={checked === i}
                  // The picked one stays enabled: a disabled answer counts as no answer.
                  disabled={locked && checked !== i}
                  onChange={() => {
                    setPicked(i);
                    setState("idle");
                  }}
                  className={cn(
                    "min-h-14 gap-0 rounded-none border-0 p-0 shadow-none hover:bg-orange-400/15 has-[>input:focus-visible]:z-10 data-checked:bg-orange-400/25 dark:bg-transparent dark:data-checked:bg-orange-400/25",
                    // The letter in front stands for both.
                    "[&>[data-slot=questionnaire-choice-indicator]]:hidden [&>[data-slot=questionnaire-choice-shortcut]]:hidden!",
                    verdict &&
                      "hover:bg-transparent data-checked:bg-transparent dark:data-checked:bg-transparent",
                    // What was tried keeps its full strength to be read.
                    verdict && "data-disabled:opacity-100",
                  )}
                >
                  <span className="flex min-h-14 items-stretch">
                    <span
                      aria-hidden
                      className={cn(
                        "grid w-14 shrink-0 place-items-center border-r border-foreground font-pixel text-xl",
                        !verdict &&
                          checked === i &&
                          "bg-foreground text-background",
                        isRight && "bg-emerald-400 text-dark",
                        isWrong && "bg-destructive text-light",
                      )}
                    >
                      {isRight ? (
                        <Check className="size-5" />
                      ) : isWrong ? (
                        <X className="size-5" />
                      ) : (
                        String.fromCharCode(65 + i)
                      )}
                    </span>
                    <span
                      className={cn(
                        "self-center px-4 py-3 text-base leading-snug",
                        isRight && "font-bold",
                        isWrong && "line-through decoration-1",
                      )}
                    >
                      {option}
                    </span>
                    {isWrong && <span className="sr-only">({t("tried")})</span>}
                  </span>
                </QuestionnaireChoice>
                {verdict && (
                  <p className="animate-in fade-in slide-in-from-top-1 pr-4 pb-4 pl-[4.5rem] text-sm leading-relaxed duration-300 motion-reduce:animate-none">
                    <strong>{lead(verdict)}</strong> {verdict.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </QuestionnaireChoices>
        <QuestionnaireError>{t("pick")}</QuestionnaireError>
      </QuestionnaireItem>
      <output className="sr-only">
        {said && `${lead(said)} ${said.explanation ?? ""}`}
      </output>
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {t("error")}
        </p>
      )}
      {right ? (
        <WayOn focus={answeredRight}>{next}</WayOn>
      ) : signInHref ? (
        <Button
          nativeButton={false}
          render={<Link href={signInHref} />}
          className={cn(ACTION, "self-start")}
        >
          {t("signInAnswer")}
          <ArrowRight aria-hidden />
        </Button>
      ) : (
        <QuestionnaireSubmit
          disabled={state === "sending" || tried}
          className={cn(ACTION, "self-start")}
        >
          {t(
            state === "sending"
              ? "answering"
              : tried
                ? "pickAnother"
                : "answer",
          )}
          <ArrowRight aria-hidden />
        </QuestionnaireSubmit>
      )}
    </Questionnaire>
  );
}
