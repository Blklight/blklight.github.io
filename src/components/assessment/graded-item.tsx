"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDown, Info } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { type ReactNode, useId, useRef, useState } from "react";
import { DigitalSignature } from "@/components/digital-signature";
import { LevelRange } from "@/components/tutorial/exercise-level";
import { AccordionContent, AccordionItem } from "@/components/ui/accordion";
import { CornerFrame } from "@/components/ui/corner-frame";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { GRADE_INK, gradeOf } from "@/features/assessment/grade";
import type { GradedTutorial } from "@/features/assessment/types";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** A piece of the result, held by corners in the grade's color. */
function Piece({
  title,
  className,
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <CornerFrame
      color="var(--grade)"
      cornerSize="xs"
      cornerOpacity={1}
      withTexture
      className={cn("p-4", className)}
    >
      {title && <h4 className={cn(LABEL, "mb-2 font-bold")}>{title}</h4>}
      {children}
    </CornerFrame>
  );
}

/**
 * A graded tutorial, after Lumen's permit card. The colored block says how it went; the strip under it opens the
 * result and slides down to close it below. One colored sheet lies behind the three parts, so the body gets its
 * sides in the very same color and texture. Goes inside an `Accordion`.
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
  const titleId = useId();
  const stripId = useId();
  const [open, setOpen] = useState(false);
  const block = useRef<HTMLDivElement>(null);
  const { title, abstract, author, href, percent, questions, own } = item;
  const { publishedAt } = item;
  const grade = gradeOf(percent);
  const date = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "medium" });

  const infos = [
    [t("item.submitted"), date(item.submittedAt)],
    [t("item.attempts"), item.attempts],
  ];

  return (
    <AccordionItem
      value={item.documentId}
      onOpenChange={(next) => {
        setOpen(next);
        // Closed from the bottom of a long result, the block may be far above the screen.
        if (!next) block.current?.scrollIntoView?.({ block: "nearest" });
      }}
      className={cn(
        GRADE_INK[grade],
        "background-texture texture-item isolate bg-(--grade) not-last:border-b-0 motion-reduce:**:data-[slot=accordion-content]:animate-none",
      )}
    >
      <div
        ref={block}
        className="flex scroll-mt-20 items-center gap-4 p-4 sm:gap-8 sm:p-5 sm:pr-10"
      >
        <div className="min-w-0 flex-1">
          <h3
            id={titleId}
            className="text-pretty break-words text-lg font-bold leading-snug sm:text-xl"
          >
            {title}
          </h3>
          {author && (
            <p className="mt-0.5 text-xs">{t("by", { name: author.name })}</p>
          )}
          <dl className="mt-4 flex flex-col gap-1 font-mono text-xs">
            {infos.map(([label, value]) => (
              <div key={label} className="flex flex-wrap gap-x-2">
                <dt className="font-bold uppercase">{label}:</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex min-w-16 shrink-0 flex-col items-center sm:min-w-20">
          <p className="text-5xl font-bold leading-none sm:text-7xl">
            <span className="sr-only">{t("grade")}: </span>
            {grade}
          </p>
          <Popover>
            <PopoverTrigger
              aria-label={t("aboutGrade", { percent })}
              className="relative z-1 mt-1 flex min-h-6 cursor-pointer items-center gap-1 font-mono text-sm font-bold tabular-nums after:absolute after:-inset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-current"
            >
              {percent}%
              <Info aria-hidden className="size-3.5" />
            </PopoverTrigger>
            <PopoverContent className="w-60 gap-1 rounded-none font-mono text-xs">
              <p className="text-sm font-bold">{t("right", questions)}</p>
              <p>{t("weight")}</p>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <AccordionContent className="p-0">
        {/* Over the sheet's grain, which is drawn on top of everything in it. */}
        <div className="background-texture relative z-1 mx-1 flex flex-col gap-3 bg-background p-3 text-foreground sm:mx-1.5 sm:gap-4 sm:p-5 [&_p]:mb-0!">
          <Piece title={t("material")}>
            {abstract && <p className="text-pretty">{abstract}</p>}
            <p className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
              {href ? (
                <Link href={href}>{t("openTutorial")}</Link>
              ) : (
                <span>{t("gone")}</span>
              )}
              <LevelRange levels={item.levels} className="font-mono text-xs" />
            </p>
          </Piece>
          {own && (
            <>
              <dl
                aria-label={t("byLevel")}
                className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col sm:gap-4"
              >
                {own.byLevel.map(({ level, right, total }) => (
                  <Piece
                    key={level}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <dt className="font-mono text-xs">
                      {te(`levels.${level}`)}
                    </dt>
                    <dd className="text-2xl font-bold tabular-nums">
                      {right}/{total}
                    </dd>
                  </Piece>
                ))}
              </dl>
              <Piece title={t("improve")}>
                {own.improve.length > 0 ? (
                  <ul className="flex flex-col gap-4">
                    {own.improve.map(({ topic, questions: missed }) => (
                      <li key={topic ?? ""}>
                        {topic && (
                          <p className="mb-1! text-base font-bold">{topic}</p>
                        )}
                        <ul className="flex flex-col gap-3">
                          {missed.map(({ question, explanation }) => (
                            <li
                              key={question}
                              className="border-l-4 border-(--grade) pl-3"
                            >
                              <p className="font-semibold">{question}</p>
                              {explanation && (
                                <p className="text-pretty">{explanation}</p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>{t("nothingToImprove")}</p>
                )}
              </Piece>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-mono text-xs">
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
                      className="border-foreground! data-checked:bg-foreground! data-unchecked:bg-foreground/25! **:data-[slot=switch-thumb]:bg-background!"
                    />
                    {t("showOnProfile")}
                  </label>
                )}
              </div>
            </>
          )}
          {author && publishedAt && (
            <Link
              href={`/${author.username}`}
              aria-label={t("signedBy", { name: author.name })}
              className="block no-underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
            >
              <DigitalSignature
                signature={author.name}
                registry={`@${author.username}`}
                timestamp={publishedAt}
              />
            </Link>
          )}
        </div>
      </AccordionContent>

      <AccordionPrimitive.Trigger
        aria-labelledby={`${stripId} ${titleId}`}
        className={cn(
          LABEL,
          "group/strip flex min-h-9 w-full cursor-pointer items-center justify-between gap-4 px-4 font-bold transition-colors hover:bg-current/10 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-solid focus-visible:outline-current sm:px-5",
        )}
      >
        <span id={stripId}>{t(open ? "close" : "open")}</span>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 transition-transform group-aria-expanded/strip:rotate-180 motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionItem>
  );
}
