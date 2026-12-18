"use client";

import { PencilRuler } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, type MouseEvent, useContext } from "react";
import type { PaperColors } from "@/components/document/types";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { toolbarButton } from "@/components/notes/marker-toggle";
import { cn } from "@/lib/utils";
import { EXERCISE_LEVELS, type PlayableExercise } from "@/types/api/exercises";
import { LABEL } from "./exercises-frame";

/** From the tutorial's reader to the entries printed on its paper, which the server renders. */
export const PracticeContext = createContext<{
  exercises: PlayableExercise[];
  open: boolean;
  toggle: (event: MouseEvent<HTMLButtonElement>) => void;
} | null>(null);

/** Opens the exercises. Renders nothing on a paper shown outside its tutorial's reader. */
export function PracticeButton({ className }: { className?: string }) {
  const t = useTranslations("exercises");
  const practice = useContext(PracticeContext);
  if (!practice?.exercises.length) return null;
  return (
    <button
      type="button"
      aria-expanded={practice.open}
      onClick={practice.toggle}
      className={cn(
        toolbarButton,
        typeTheme("tutorial").solid,
        "cursor-pointer select-none shadow-none",
        className,
      )}
    >
      <PencilRuler aria-hidden className="size-3.5" />
      {t("practice")}{" "}
      <span className="opacity-80">
        {t("count", { count: practice.exercises.length })}
      </span>
    </button>
  );
}

/** The end of the theory, on the document's own paper: how hard the exercises are and the way to them. */
export function PracticeBlock({ paper }: { paper: PaperColors | null }) {
  const t = useTranslations("exercises");
  const practice = useContext(PracticeContext);
  if (!practice?.exercises.length) return null;
  const levels = EXERCISE_LEVELS.filter((level) =>
    practice.exercises.some((e) => e.level === level),
  ).map((level) => t(`levels.${level}`));
  return (
    <div
      className="mt-12 flex flex-wrap items-center justify-between gap-4 border border-current p-5"
      style={{ color: paper?.text }}
    >
      <div>
        <p className="font-semibold">{t("endTitle")}</p>
        <p className={cn(LABEL, "mt-1 opacity-80")}>
          {t("level")}:{" "}
          {levels.length > 1
            ? t("levelRange", {
                from: levels[0],
                to: levels[levels.length - 1],
              })
            : levels[0]}
        </p>
      </div>
      <PracticeButton />
    </div>
  );
}
