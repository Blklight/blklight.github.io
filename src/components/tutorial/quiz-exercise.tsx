"use client";

import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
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

const letter = (i: number) => String.fromCharCode(65 + i);

/**
 * A question with one right answer, checked by the API: the page only learns which one it is after it is found.
 * Each answer stays marked, and why it is right or wrong is told below the options.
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
  // Counts the fresh starts on a solved question. It stays solved: one right answer is enough for the API.
  const [round, setRound] = useState(0);
  const form = useRef<HTMLFormElement>(null);

  const verdictOf = (i: number): Verdict | undefined =>
    answers[i] ??
    (exercise.solved && round === 0 && i === correctIndex
      ? { isCorrect: true, explanation: explanations?.[i] }
      : undefined);
  const answeredRight = Object.values(answers).some((a) => a.isCorrect);
  const right = options.some((_, i) => verdictOf(i)?.isCorrect);
  const checked = picked ?? (right ? (correctIndex ?? null) : null);
  const locked = right || state === "sending";
  const tried = picked !== null && !!verdictOf(picked);

  // The button just used is gone: the keyboard goes back to the options, to pick again.
  useEffect(() => {
    if (answeredRight || (last === null && round === 0)) return;
    const radio =
      form.current?.querySelector<HTMLElement>("input:checked") ??
      form.current?.querySelector<HTMLElement>("input");
    radio?.focus({ preventScroll: true });
  }, [answeredRight, last, round]);

  const redo = () => {
    setPicked(null);
    setAnswers({});
    setLast(null);
    setRound(round + 1);
  };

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

  // The picked one's, once tried; until then the last answer's stays to be read.
  const saidOf = checked !== null && verdictOf(checked) ? checked : last;
  const said = saidOf === null ? undefined : verdictOf(saidOf);

  return (
    <Questionnaire
      key={round}
      ref={form}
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
        {/* pt and pr: the room the picked one pops into. */}
        <QuestionnaireChoices className="gap-4 pt-2 pr-2">
          {options.map((option, i) => {
            const verdict = verdictOf(i);
            const isRight = verdict?.isCorrect === true;
            const isWrong = verdict?.isCorrect === false;
            return (
              <QuestionnaireChoice
                // biome-ignore lint/suspicious/noArrayIndexKey: the answer sent is the option's position
                key={i}
                value={String(i)}
                checked={checked === i}
                // The picked one stays enabled: a disabled answer counts as no answer.
                disabled={locked && checked !== i}
                onChange={() => {
                  setPicked(i);
                  setState("idle");
                }}
                className={cn(
                  "min-h-14 gap-0 rounded-none border-foreground bg-background p-0 shadow-none transition-[box-shadow,transform,background-color] duration-200 ease-out hover:bg-orange-50 data-checked:border-foreground data-checked:bg-background motion-reduce:transition-none dark:bg-background dark:hover:bg-orange-400/15 dark:data-checked:bg-background",
                  // The letter in front stands for both.
                  "[&>[data-slot=questionnaire-choice-indicator]]:hidden [&>[data-slot=questionnaire-choice-shortcut]]:hidden!",
                  checked === i &&
                    "shadow-pop-bl-static [--shadow-pop-color:var(--color-orange-400)]",
                  verdict && "hover:bg-background dark:hover:bg-background",
                  isRight && "[--shadow-pop-color:var(--color-emerald-400)]",
                  isWrong && "[--shadow-pop-color:var(--destructive)]",
                )}
              >
                <span className="flex min-h-14 items-stretch">
                  <span
                    aria-hidden
                    className={cn(
                      "grid w-12 shrink-0 place-items-center border-r border-foreground font-pixel text-xl",
                      checked === i && "bg-orange-400 text-dark",
                      isRight && "bg-emerald-400 text-dark",
                      isWrong && "bg-destructive text-light",
                    )}
                  >
                    {isRight ? (
                      <Check className="size-5" />
                    ) : isWrong ? (
                      <X className="size-5" />
                    ) : (
                      letter(i)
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
            );
          })}
        </QuestionnaireChoices>
        <QuestionnaireError>{t("pick")}</QuestionnaireError>
      </QuestionnaireItem>
      <output className="-mb-6 block">
        {said && saidOf !== null && (
          <div
            key={saidOf}
            className={cn(
              "mb-6 animate-in fade-in border border-foreground px-5 py-4 leading-relaxed duration-300 motion-reduce:animate-none",
              said.isCorrect
                ? "bg-emerald-100 dark:bg-emerald-400/15"
                : "bg-destructive/10",
            )}
          >
            <p className="font-bold">
              {letter(saidOf)}. {t(said.isCorrect ? "right" : "wrong")}
            </p>
            {said.explanation && (
              <p className="mt-1 text-sm leading-relaxed">{said.explanation}</p>
            )}
          </div>
        )}
      </output>
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {t("error")}
        </p>
      )}
      {right ? (
        <div className="flex flex-wrap items-end gap-3">
          <WayOn focus={answeredRight}>{next}</WayOn>
          <Button
            variant="outline"
            onClick={redo}
            className="h-12 gap-2 px-5 font-mono text-xs uppercase tracking-widest"
          >
            <RotateCcw aria-hidden />
            {t("redo")}
          </Button>
        </div>
      ) : signInHref ? (
        <Button
          nativeButton={false}
          render={<Link href={signInHref} />}
          className={cn(ACTION, "self-start")}
        >
          {t("signInAnswer")}
          <ArrowRight aria-hidden />
        </Button>
      ) : tried ? (
        <p className="flex min-h-12 items-center font-semibold">
          {t("pickAnother")}
        </p>
      ) : (
        <QuestionnaireSubmit
          disabled={state === "sending"}
          className={cn(ACTION, "self-start")}
        >
          {t(state === "sending" ? "answering" : "answer")}
          <ArrowRight aria-hidden />
        </QuestionnaireSubmit>
      )}
    </Questionnaire>
  );
}
