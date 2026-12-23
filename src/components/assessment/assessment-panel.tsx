"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { ACTION, Sheet, SheetCode } from "@/components/tutorial/exercise-sheet";
import {
  ExercisePaper,
  ExercisesFrame,
} from "@/components/tutorial/exercises-frame";
import { STEP } from "@/components/tutorial/exercises-panel";
import { QuizChoice } from "@/components/tutorial/quiz-choice";
import { Accordion } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Questionnaire,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import {
  isConflict,
  useAssessment,
  useHandIn,
} from "@/features/assessment/queries";
import { useAttemptDraft } from "@/features/assessment/use-attempt-draft";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { PlayableExercise } from "@/types/api/exercises";
import { GradedItem } from "./graded-item";

type Question = Extract<PlayableExercise, { type: "quiz" }>;

const RULES = ["count", "once", "open", "again", "private"] as const;

interface Props {
  documentId: string;
  exercises: PlayableExercise[];
  /** The open question's id. */
  current: string | null;
  onGo: (id: string) => void;
  /** Where a visitor goes to sign in; undefined with a session. */
  signInHref?: string;
  onClose: () => void;
}

/** A graded tutorial's questions beside its text: the rules, then every answer handed in at once, then the result. */
export function AssessmentPanel({
  documentId,
  exercises,
  current,
  onGo,
  signInHref,
  onClose,
}: Props) {
  const t = useTranslations("assessment");
  const tc = useTranslations("common");
  const {
    data: status,
    isError,
    refetch,
  } = useAssessment(documentId, !signInHref);
  const username = useAuthStore((s) => s.user?.username) ?? "";
  const draft = useAttemptDraft(documentId, username);
  const handIn = useHandIn(documentId);
  const [taking, setTaking] = useState(Object.keys(draft.answers).length > 0);
  const questions = exercises.filter((e): e is Question => e.type === "quiz");

  // Each view has its own key: it mounts anew, and the frame takes the keyboard to it.
  const note = (key: string, children: ReactNode) => (
    <ExercisesFrame key={key} title={t("title")} onClose={onClose}>
      <ExercisePaper>{children}</ExercisePaper>
    </ExercisesFrame>
  );
  const intro = (action: ReactNode) =>
    note(
      "intro",
      <>
        <h2 className="text-xl font-bold tracking-tight">{t("worth")}</h2>
        <ul className="my-5 list-disc space-y-2 pl-5 text-sm leading-relaxed">
          {RULES.map((rule) => (
            <li key={rule}>
              {t(`rules.${rule}`, { count: questions.length })}
            </li>
          ))}
        </ul>
        {action}
      </>,
    );

  if (signInHref)
    return intro(
      <Button
        nativeButton={false}
        render={<Link href={signInHref} />}
        className={ACTION}
      >
        {t("signIn")}
        <ArrowRight aria-hidden />
      </Button>,
    );
  if (!status)
    return note(
      "loading",
      isError ? (
        <>
          <p role="alert" className="mb-4 text-sm">
            {t("loadError")}
          </p>
          <Button variant="outline" onClick={() => void refetch()}>
            {tc("retry")}
          </Button>
        </>
      ) : (
        <output className="text-sm">{t("loading")}</output>
      ),
    );
  if (status.isAuthor)
    return note("author", <p className="text-sm">{t("isAuthor")}</p>);

  if (taking && !status.retryAt && questions.length >= status.minQuestions)
    return (
      <Questions
        key="questions"
        questions={questions}
        current={current}
        onGo={onGo}
        answers={draft.answers}
        onAnswer={draft.answer}
        sending={handIn.isPending}
        error={
          handIn.isError
            ? t(isConflict(handIn.error) ? "changed" : "failed")
            : null
        }
        onHandIn={(answers) =>
          handIn.mutate(answers, {
            onSuccess: () => {
              draft.clear();
              setTaking(false);
            },
          })
        }
        onClose={onClose}
      />
    );

  const start = () => {
    handIn.reset();
    setTaking(true);
  };
  const retry = () => {
    onGo(questions[0].id);
    start();
  };
  if (status.result) {
    const last = handIn.data?.attempt.percent;
    return (
      <ExercisesFrame key="result" title={t("title")} onClose={onClose}>
        {last !== undefined && last < status.result.percent && (
          <ExercisePaper className="mb-3 p-4 md:p-4">
            <p className="text-sm">{t("thisAttempt", { percent: last })}</p>
          </ExercisePaper>
        )}
        <Accordion defaultValue={[documentId]}>
          <GradedItem
            item={status.result}
            inTutorial
            onRetry={
              questions.length >= status.minQuestions ? retry : undefined
            }
          />
        </Accordion>
      </ExercisesFrame>
    );
  }
  if (questions.length < status.minQuestions)
    return note("few", <p className="text-sm">{t("tooFew")}</p>);
  return intro(
    <Button onClick={start} className={ACTION}>
      {t("start")}
      <ArrowRight aria-hidden />
    </Button>,
  );
}

function Questions({
  questions,
  current,
  onGo,
  answers,
  onAnswer,
  sending,
  error,
  onHandIn,
  onClose,
}: {
  questions: Question[];
  current: string | null;
  onGo: (id: string) => void;
  answers: Record<string, string>;
  onAnswer: (id: string, option: string) => void;
  sending: boolean;
  error: string | null;
  onHandIn: (answers: { exerciseId: string; answer: string | null }[]) => void;
  onClose: () => void;
}) {
  const t = useTranslations("assessment");
  const te = useTranslations("exercises");
  const [asking, setAsking] = useState(false);
  const index = Math.max(
    0,
    questions.findIndex((q) => q.id === current),
  );
  const { id, level, data } = questions[index];
  const isLast = index === questions.length - 1;
  // An answer kept from before may be to an option that is gone.
  const answerOf = (q: Question) =>
    q.data.options.includes(answers[q.id]) ? answers[q.id] : null;
  const blank = questions.filter((q) => answerOf(q) === null);
  const next = () => (isLast ? setAsking(true) : onGo(questions[index + 1].id));

  return (
    <ExercisesFrame
      title={t("title")}
      meta={t("answered", {
        answered: questions.length - blank.length,
        total: questions.length,
      })}
      onClose={onClose}
      footer={
        <>
          {error && (
            <p role="alert" className="mb-2 text-sm text-destructive">
              {error}
            </p>
          )}
          <nav aria-label={t("title")} className="flex justify-between gap-3">
            <Button
              variant="outline"
              disabled={index === 0}
              onClick={() => onGo(questions[index - 1].id)}
              className={STEP}
            >
              <ChevronLeft aria-hidden />
              {te("previous")}
            </Button>
            <Button
              variant={isLast ? "default" : "outline"}
              disabled={sending}
              onClick={next}
              className={STEP}
            >
              {isLast ? t(sending ? "handingIn" : "handIn") : te("next")}
              <ChevronRight aria-hidden />
            </Button>
          </nav>
        </>
      }
    >
      <Sheet
        number={index + 1}
        total={questions.length}
        type="quiz"
        level={level}
      >
        <Questionnaire
          key={id}
          shortcuts="letters"
          items={[
            {
              name: id,
              choices: data.options.map((_, i) => ({ value: String(i) })),
            },
          ]}
          onSubmit={(event) => {
            event.preventDefault();
            next();
          }}
        >
          <QuestionnaireItem name={id} className="gap-6">
            <QuestionnaireTitle className="whitespace-pre-line text-xl font-bold leading-snug tracking-tight md:text-2xl md:leading-snug">
              {data.question}
            </QuestionnaireTitle>
            <SheetCode code={data.code} />
            <QuestionnaireChoices className="gap-4 pt-2 pr-2">
              {data.options.map((option, i) => (
                <QuizChoice
                  key={option}
                  index={i}
                  option={option}
                  checked={answers[id] === option}
                  disabled={sending}
                  onChange={() => onAnswer(id, option)}
                />
              ))}
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      </Sheet>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirm.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              <span className={cn(blank.length > 0 && "font-bold")}>
                {t("confirm.blank", { count: blank.length })}
              </span>{" "}
              {t("confirm.body")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => blank.length > 0 && onGo(blank[0].id)}
            >
              {t(blank.length > 0 ? "confirm.toBlank" : "confirm.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setAsking(false);
                onHandIn(
                  questions.map((q) => ({
                    exerciseId: q.id,
                    answer: answerOf(q),
                  })),
                );
              }}
            >
              {t("handIn")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ExercisesFrame>
  );
}
