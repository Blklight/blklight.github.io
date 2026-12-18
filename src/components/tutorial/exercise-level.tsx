import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { EXERCISE_LEVELS, type ExerciseLevel } from "@/types/api/exercises";

/** How hard an exercise is: the word, with one to three filled squares. */
export function LevelMark({ level }: { level: ExerciseLevel }) {
  const t = useTranslations("exercises");
  const rank = EXERCISE_LEVELS.indexOf(level);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className="inline-flex gap-0.5">
        {EXERCISE_LEVELS.map((l, i) => (
          <span
            key={l}
            className={cn(
              "size-2 border border-current",
              i <= rank && "bg-current",
            )}
          />
        ))}
      </span>
      <span className="sr-only">{t("level")}: </span>
      {t(`levels.${level}`)}
    </span>
  );
}
