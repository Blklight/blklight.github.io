"use client";

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { GRADE_INK, gradeOf } from "@/features/assessment/grade";
import type { GradedTutorial, Improvement } from "@/features/assessment/types";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-dark/20 py-4 first:border-t-0">
      <h4 className={cn(LABEL, "mb-2 font-bold")}>{title}</h4>
      {children}
    </section>
  );
}

function Improve({ improve }: { improve: Improvement[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {improve.map(({ topic, questions }) => (
        <li key={topic ?? ""}>
          {topic && <p className="text-base font-bold">{topic}</p>}
          <ul className="flex flex-col gap-2">
            {questions.map(({ question, explanation }) => (
              <li key={question} className="border-l-2 border-dark/30 pl-3">
                <p className="font-semibold">{question}</p>
                {explanation && <p className="text-pretty">{explanation}</p>}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/**
 * A graded tutorial, after Lumen's permit card: the colored block with the grade opens it, and the strip in the
 * same color slides down to close it below. Goes inside an `Accordion`.
 */
export function GradedItem({
  item,
  onPublicChange,
}: {
  item: GradedTutorial;
  onPublicChange?: (isPublic: boolean) => void;
}) {
  const t = useTranslations("assessment");
  const te = useTranslations("exercises");
  const format = useFormatter();
  const switchId = useId();
  const { title, author, href, percent, attempts, own } = item;
  const grade = gradeOf(percent);
  const ink = GRADE_INK[grade];
  const date = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "medium" });

  return (
    <AccordionItem
      value={item.documentId}
      className="not-last:border-b-0 text-dark motion-reduce:**:data-[slot=accordion-content]:animate-none"
    >
      <AccordionTrigger
        className={cn(
          ink,
          "background-texture cursor-pointer items-center gap-3 rounded-none border-0 p-4 hover:no-underline focus-visible:ring-0 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-solid focus-visible:outline-current sm:gap-6 sm:p-5 **:data-[slot=accordion-trigger-icon]:ml-0 **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-current",
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-pretty break-words text-lg font-bold leading-snug sm:text-xl">
            {title}
          </span>
          <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
            {author && <span>{t("by", { name: author.name })}</span>}
            <span>{date(item.submittedAt)}</span>
            <span>{t("attempts", { count: attempts })}</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-center">
          <span className="sr-only">{t("grade")}: </span>
          <span className="text-6xl font-bold leading-none sm:text-8xl">
            {grade}
          </span>
          <span className="mt-1 font-mono text-sm font-bold tabular-nums">
            {percent}%
          </span>
        </span>
      </AccordionTrigger>

      <AccordionContent className="bg-light px-4 py-0 sm:px-5 [&_p:not(:last-child)]:mb-0">
        <Section title={t("material")}>
          <p>
            {href ? <Link href={href}>{title}</Link> : t("gone", { title })}
          </p>
          {author && (
            <p>
              {t.rich("author", {
                name: author.name,
                link: (chunks) => (
                  <Link href={`/${author.username}`}>{chunks}</Link>
                ),
              })}
            </p>
          )}
        </Section>
        {own && (
          <>
            <Section title={t("byLevel")}>
              <dl className="flex flex-wrap gap-x-8 gap-y-2">
                {own.levels.map(({ level, right, total }) => (
                  <div key={level}>
                    <dt className="font-mono text-xs">
                      {te(`levels.${level}`)}
                    </dt>
                    <dd className="text-lg font-bold tabular-nums">
                      {right}/{total}
                    </dd>
                  </div>
                ))}
              </dl>
            </Section>
            <Section title={t("improve")}>
              {own.improve.length > 0 ? (
                <Improve improve={own.improve} />
              ) : (
                <p>{t("nothingToImprove")}</p>
              )}
            </Section>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-dark/20 py-4 font-mono text-xs">
              {own.retryAt ? (
                <span>{t("retryAt", { date: date(own.retryAt) })}</span>
              ) : (
                href && <Link href={href}>{t("retry")}</Link>
              )}
              {onPublicChange && (
                <label
                  htmlFor={switchId}
                  className="flex min-h-6 cursor-pointer items-center gap-2"
                >
                  <Switch
                    id={switchId}
                    checked={own.isPublic}
                    onCheckedChange={onPublicChange}
                    className="border-dark! data-checked:bg-dark! data-unchecked:bg-dark/25! **:data-[slot=switch-thumb]:bg-light!"
                  />
                  {t("showOnProfile")}
                </label>
              )}
            </div>
          </>
        )}
      </AccordionContent>
      <div
        aria-hidden
        className={cn(ink, "background-texture h-4 border-t border-dark/40")}
      />
    </AccordionItem>
  );
}
