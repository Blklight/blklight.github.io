"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef } from "react";
import { FILED_LABEL } from "@/components/notebook/filed";
import {
  optionLetter,
  PollFiled,
  usePollDocument,
} from "@/components/polls/poll-block";
import {
  MAX_POLL_OPTIONS,
  newPollId,
  OPTION_MAX,
  PollNode,
  pollAttrs,
  pollReady,
  QUESTION_MAX,
} from "@/features/polls/poll-node";
import { usePolls } from "@/features/polls/queries";
import { cn } from "@/lib/utils";

const FIELD =
  "min-w-0 rounded-xs bg-transparent text-dark outline-none placeholder:text-dark/65 focus-visible:ring-2 focus-visible:ring-dark";
const BUTTON = cn(
  FILED_LABEL,
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xs border border-dark px-3 outline-none hover:bg-dark/10 focus-visible:ring-2 focus-visible:ring-dark",
);

function PollView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const t = useTranslations("poll");
  const te = useTranslations("poll.editor");
  const name = useId();
  const list = useRef<HTMLUListElement>(null);
  const poll = pollAttrs(node.attrs);
  const { options } = poll;
  const { data } = usePolls(usePollDocument());
  const votes = data?.find((r) => r.pollId === poll.id)?.totalVotes ?? 0;

  const focusOption = (i: number) =>
    list.current?.querySelectorAll<HTMLElement>("input")[i]?.focus();
  const addOption = () => {
    updateAttributes({ options: [...options, { id: newPollId(), label: "" }] });
    requestAnimationFrame(() => focusOption(options.length));
  };

  return (
    <NodeViewWrapper
      contentEditable={false}
      data-poll={poll.id}
      className={cn(
        "relative rounded-xs outline-offset-8",
        selected && "outline-2 outline-foreground",
      )}
    >
      <PollFiled closed={poll.closed}>
        <div className="flex flex-col gap-4">
          <textarea
            aria-label={te("question")}
            placeholder={te("questionPlaceholder")}
            value={poll.question}
            maxLength={QUESTION_MAX}
            rows={1}
            onChange={(e) =>
              // One line of text, as it is read.
              updateAttributes({ question: e.target.value.replace(/\n/g, " ") })
            }
            className={cn(
              FIELD,
              "field-sizing-content w-full resize-none text-lg font-bold leading-snug",
            )}
          />
          <ul ref={list} className="m-0 list-none p-0 flex flex-col gap-2">
            {options.map((option, i) => (
              <li
                key={option.id}
                className="m-0 flex min-h-11 items-stretch border border-dark bg-cyber-yellow-50"
              >
                <span
                  aria-hidden
                  className="grid w-10 shrink-0 place-items-center border-r border-dark font-pixel text-lg"
                >
                  {optionLetter(i)}
                </span>
                <input
                  aria-label={te("option", { n: i + 1 })}
                  placeholder={te("option", { n: i + 1 })}
                  value={option.label}
                  maxLength={OPTION_MAX}
                  onChange={(e) =>
                    updateAttributes({
                      options: options.map((o) =>
                        o.id === option.id
                          ? { ...o, label: e.target.value }
                          : o,
                      ),
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    if (i < options.length - 1) focusOption(i + 1);
                    else if (options.length < MAX_POLL_OPTIONS) addOption();
                  }}
                  className={cn(FIELD, "flex-1 px-3 text-base")}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    aria-label={te("removeOption", { n: i + 1 })}
                    title={te("removeOption", { n: i + 1 })}
                    onClick={() => {
                      updateAttributes({
                        options: options.filter((o) => o.id !== option.id),
                      });
                      requestAnimationFrame(() =>
                        focusOption(Math.min(i, options.length - 2)),
                      );
                    }}
                    className="grid w-11 shrink-0 cursor-pointer place-items-center text-dark outline-none hover:bg-dark/10 focus-visible:ring-2 focus-visible:ring-dark"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {options.length < MAX_POLL_OPTIONS && (
              <button type="button" onClick={addOption} className={BUTTON}>
                <Plus aria-hidden className="size-3.5" />
                {te("addOption")}
              </button>
            )}
            <fieldset
              disabled={votes > 0}
              title={votes > 0 ? te("kindLocked") : te("kind")}
              className={cn(FILED_LABEL, "flex gap-4 disabled:opacity-70")}
            >
              <legend className="sr-only">{te("kind")}</legend>
              {(["single", "multiple"] as const).map((kind) => (
                <label
                  key={kind}
                  className="inline-flex h-8 items-center gap-1.5"
                >
                  <input
                    type="radio"
                    name={name}
                    checked={poll.multiple === (kind === "multiple")}
                    onChange={() =>
                      updateAttributes({ multiple: kind === "multiple" })
                    }
                    className="size-4 accent-dark"
                  />
                  {te(kind)}
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              onClick={() => updateAttributes({ closed: !poll.closed })}
              className={cn(BUTTON, "sm:ml-auto")}
            >
              {te(poll.closed ? "reopen" : "close")}
            </button>
          </div>
          <div className="flex flex-col gap-1 text-xs leading-relaxed">
            {votes > 0 && (
              <p>
                <b>{t("total", { count: votes })}.</b> {te("hasVotes")}
              </p>
            )}
            <p>{te(pollReady(poll) ? "saveHint" : "unfinished")}</p>
          </div>
        </div>
      </PollFiled>
      <button
        type="button"
        aria-label={te("remove")}
        title={te("remove")}
        onClick={deleteNode}
        className="absolute top-0.5 right-0 grid size-7 cursor-pointer place-items-center rounded-xs outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground"
      >
        <X aria-hidden className="size-4" />
      </button>
    </NodeViewWrapper>
  );
}

export const PollWithView = PollNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(PollView);
  },
});
