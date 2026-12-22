"use client";

import { ArrowRight, ChartBarBig, Check, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { FILED_LABEL, Filed } from "@/components/notebook/filed";
import { buttonVariants } from "@/components/ui/button";
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { NOT_QUOTED } from "@/features/notes/anchor";
import type { PollResult } from "@/features/polls/api";
import { type Poll, writtenOptions } from "@/features/polls/poll-node";
import { usePolls, useVote } from "@/features/polls/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";

/** The document the polls in the text belong to. */
const PollContext = createContext<{ documentId?: string; path?: string }>({});
export const usePollDocument = () => use(PollContext).documentId;

export function PollScope({
  documentId,
  path,
  children,
}: {
  /** Undefined for a document not saved yet. */
  documentId: string | undefined;
  /** The reader's address, to come back to after signing in. */
  path?: string;
  children: ReactNode;
}) {
  return <PollContext value={{ documentId, path }}>{children}</PollContext>;
}

/** Filed as a tutorial's exercises are, in the article's own color. The body stays light: inside, yellow tells the vote. */
const POLL_PAPER = { tab: "bg-cyber-yellow-400", body: "bg-light" };
const ACTION =
  "h-10 justify-between gap-4 rounded-xs bg-dark px-4 font-mono text-xs uppercase tracking-widest text-light hover:bg-dark/85 focus-visible:ring-dark/50";

export const optionLetter = (i: number) => String.fromCharCode(65 + i);

export function PollFiled({
  closed,
  children,
}: {
  closed: boolean;
  children: ReactNode;
}) {
  const t = useTranslations("poll");
  return (
    <div
      {...NOT_QUOTED}
      className="not-prose my-5 text-left font-mono indent-0 hyphens-none [&_p]:text-left [&_p]:indent-0"
    >
      <Filed
        color={POLL_PAPER}
        tab={
          <>
            <ChartBarBig aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate pr-1 font-bold">
              {closed ? `${t("title")} · ${t("closed")}` : t("title")}
            </span>
          </>
        }
      >
        {children}
      </Filed>
    </div>
  );
}

/** A poll in the text, for whoever reads it. Renders nothing on a paper shown outside a reader. */
export function PollBlock({ poll }: { poll: Poll }) {
  const { documentId, path } = use(PollContext);
  return documentId ? (
    <LivePoll documentId={documentId} path={path} poll={poll} />
  ) : null;
}

function LivePoll({
  documentId,
  path,
  poll,
}: {
  documentId: string;
  path: string | undefined;
  poll: Poll;
}) {
  const signedIn = useSignedIn();
  const { data, isError, refetch } = usePolls(documentId);
  const vote = useVote(documentId);
  return (
    <PollCard
      poll={poll}
      result={data?.find((r) => r.pollId === poll.id)}
      onRetry={isError ? () => void refetch() : undefined}
      onVote={(optionIds) => vote.mutateAsync({ pollId: poll.id, optionIds })}
      signInHref={
        signedIn === false
          ? `/auth?next=${encodeURIComponent(path ?? "/")}`
          : undefined
      }
    />
  );
}

interface PollCardProps {
  poll: Poll;
  /** Undefined while it loads. */
  result: PollResult | undefined;
  /** Rejects when the vote could not be sent. */
  onVote: (optionIds: string[]) => Promise<unknown>;
  /** Where a reader without a session goes to vote; undefined with one. */
  signInHref?: string;
  /** Given when the result failed to load. */
  onRetry?: () => void;
}

export function PollCard({
  poll,
  result,
  onVote,
  signInHref,
  onRetry,
}: PollCardProps) {
  const t = useTranslations("poll");
  const [voting, setVoting] = useState(false);
  const [justVoted, setJustVoted] = useState(false);
  const closed = result?.closed ?? poll.closed;
  const showResult = !!result?.counts && (closed || !voting);

  return (
    <PollFiled closed={closed}>
      {showResult ? (
        <Result
          poll={poll}
          result={result}
          focus={justVoted}
          onChange={closed || signInHref ? undefined : () => setVoting(true)}
        />
      ) : (
        <Ballot
          poll={poll}
          result={result}
          focus={voting}
          signInHref={signInHref}
          onVote={async (optionIds) => {
            await onVote(optionIds);
            setJustVoted(true);
            setVoting(false);
          }}
          onKeep={
            voting
              ? () => {
                  setJustVoted(true);
                  setVoting(false);
                }
              : undefined
          }
        />
      )}
      {onRetry && !result && (
        <p role="alert" className="mt-4 text-sm">
          {t("loadError")}{" "}
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer font-bold underline underline-offset-4"
          >
            {t("retry")}
          </button>
        </p>
      )}
    </PollFiled>
  );
}

const TITLE = "text-pretty font-mono text-lg font-bold leading-snug";

function Total({ result }: { result: PollResult | undefined }) {
  const t = useTranslations("poll");
  return (
    <span className={cn(FILED_LABEL, "min-h-4")}>
      {result && t("total", { count: result.totalVotes })}
    </span>
  );
}

function Ballot({
  poll,
  result,
  focus,
  signInHref,
  onVote,
  onKeep,
}: {
  poll: Poll;
  result: PollResult | undefined;
  /** Opened from the result: the keyboard goes on from the options. */
  focus: boolean;
  signInHref: string | undefined;
  onVote: (optionIds: string[]) => Promise<void>;
  /** Back to the result as it is. */
  onKeep: (() => void) | undefined;
}) {
  const t = useTranslations("poll");
  const name = useId();
  const [picked, setPicked] = useState<string[]>(result?.myVote ?? []);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const options = writtenOptions(poll);
  const disabled = !result || !!signInHref || state === "sending";

  useEffect(() => {
    if (!focus) return;
    const input =
      form.current?.querySelector<HTMLElement>("input:checked") ??
      form.current?.querySelector<HTMLElement>("input");
    input?.focus({ preventScroll: true });
  }, [focus]);

  const submit = async () => {
    if (picked.length === 0 || disabled) return;
    setState("sending");
    try {
      await onVote(
        options.map((o) => o.id).filter((id) => picked.includes(id)),
      );
    } catch {
      setState("failed");
    }
  };

  return (
    <Questionnaire
      ref={form}
      className="gap-4"
      items={[
        {
          name,
          required: true,
          choices: options.map((o) => ({ value: o.id, disabled })),
        },
      ]}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <QuestionnaireItem
        name={name}
        multiple={poll.multiple}
        required
        className="gap-0"
      >
        <QuestionnaireTitle
          className={cn(TITLE, poll.multiple ? "mb-1!" : "mb-3!")}
        >
          {poll.question}
        </QuestionnaireTitle>
        {poll.multiple && (
          <QuestionnaireDescription className="mb-3 text-dark">
            {t("multipleHint")}
          </QuestionnaireDescription>
        )}
        <QuestionnaireChoices className="gap-2">
          {options.map((option, i) => {
            const checked = picked.includes(option.id);
            return (
              <QuestionnaireChoice
                key={option.id}
                value={option.id}
                checked={checked}
                disabled={disabled}
                onChange={() => {
                  setState("idle");
                  setPicked((now) =>
                    !poll.multiple
                      ? [option.id]
                      : checked
                        ? now.filter((id) => id !== option.id)
                        : [...now, option.id],
                  );
                }}
                className={cn(
                  "gap-0 rounded-xs border-dark bg-white p-0 text-dark shadow-none hover:bg-cyber-yellow-50 has-[>input:focus-visible]:border-dark has-[>input:focus-visible]:ring-dark/50 data-checked:border-dark data-checked:bg-white data-disabled:opacity-100 dark:bg-white dark:hover:bg-cyber-yellow-50 dark:data-checked:bg-white",
                  // The letter in front stands for it.
                  "[&>[data-slot=questionnaire-choice-indicator]]:hidden",
                )}
              >
                <span className="flex min-h-11 items-stretch">
                  <span
                    aria-hidden
                    className={cn(
                      "grid w-10 shrink-0 place-items-center border-r border-dark font-pixel text-lg",
                      checked && "bg-cyber-yellow-400",
                    )}
                  >
                    {checked ? <Check className="size-4" /> : optionLetter(i)}
                  </span>
                  <span className="min-w-0 self-center px-3 py-2 text-base leading-snug wrap-anywhere">
                    {option.label}
                  </span>
                </span>
              </QuestionnaireChoice>
            );
          })}
        </QuestionnaireChoices>
        <QuestionnaireError className="mt-3 font-bold text-dark">
          {t("pick")}
        </QuestionnaireError>
      </QuestionnaireItem>
      {state === "failed" && (
        <p role="alert" className="text-sm font-bold">
          {t("error")}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {signInHref ? (
          <Link
            href={signInHref}
            className={cn(
              buttonVariants(),
              ACTION,
              // Longer than "Votar": on a narrow phone it takes two lines.
              "h-auto min-h-10 max-w-full shrink whitespace-normal no-underline",
            )}
          >
            {t("signIn")}
            <ArrowRight aria-hidden />
          </Link>
        ) : (
          <QuestionnaireSubmit disabled={disabled} className={ACTION}>
            {t(state === "sending" ? "voting" : "vote")}
            <ArrowRight aria-hidden />
          </QuestionnaireSubmit>
        )}
        {onKeep && (
          <TextButton onClick={onKeep}>
            {t(result?.myVote.length ? "keep" : "back")}
          </TextButton>
        )}
        <Total result={result} />
      </div>
    </Questionnaire>
  );
}

function TextButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        FILED_LABEL,
        "relative inline-flex cursor-pointer items-center gap-1.5 rounded-xs font-bold underline-offset-4 outline-none after:absolute after:-inset-2 hover:underline focus-visible:ring-2 focus-visible:ring-dark",
      )}
    >
      {children}
    </button>
  );
}

function Result({
  poll,
  result,
  focus,
  onChange,
}: {
  poll: Poll;
  result: PollResult;
  /** The vote was just sent: the form it was in is gone. */
  focus: boolean;
  onChange: (() => void) | undefined;
}) {
  const t = useTranslations("poll");
  const percent = new Intl.NumberFormat(useLocale(), { style: "percent" });
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focus) root.current?.focus({ preventScroll: true });
  }, [focus]);

  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={t("result", { question: poll.question })}
      className="flex flex-col gap-4 outline-none"
    >
      <p className={TITLE}>{poll.question}</p>
      <ul className="m-0 list-none p-0 flex flex-col gap-3">
        {writtenOptions(poll).map((option) => {
          const votes = result.counts?.[option.id] ?? 0;
          const share = result.totalVotes ? votes / result.totalVotes : 0;
          return (
            <li key={option.id} className="m-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-base leading-snug">
                  <span className="min-w-0 wrap-anywhere">{option.label}</span>
                  {result.myVote.includes(option.id) && (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold">
                      <Check aria-hidden className="size-3.5" />
                      {t("mine")}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  <b>{percent.format(share)}</b> ·{" "}
                  {t("votes", { count: votes })}
                </span>
              </div>
              <div
                aria-hidden
                className="mt-1.5 h-3 border border-dark bg-white"
              >
                <div
                  className={cn(
                    "h-full bg-cyber-yellow-400",
                    share > 0 && share < 1 && "border-r border-dark",
                  )}
                  style={{ width: `${share * 100}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {onChange && (
          <TextButton onClick={onChange}>
            {result.myVote.length > 0 && (
              <RotateCcw aria-hidden className="size-3.5" />
            )}
            {t(result.myVote.length > 0 ? "change" : "vote")}
          </TextButton>
        )}
        <Total result={result} />
      </div>
    </section>
  );
}
