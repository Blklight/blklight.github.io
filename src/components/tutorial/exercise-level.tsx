import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { EXERCISE_LEVELS, type ExerciseLevel } from "@/types/api/exercises";

/** From the easiest to the hardest of some exercises, in words and in squares. Nothing without any. */
export function LevelRange({
  levels,
  className,
}: {
  levels: readonly ExerciseLevel[];
  className?: string;
}) {
  const t = useTranslations("exercises");
  const ranks = levels.map((level) => EXERCISE_LEVELS.indexOf(level));
  if (ranks.length === 0) return null;
  const low = Math.min(...ranks);
  const high = Math.max(...ranks);
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span aria-hidden className="inline-flex shrink-0 gap-0.5">
        {EXERCISE_LEVELS.map((level, i) => (
          <span
            key={level}
            className={cn(
              "size-2 border border-current",
              i <= high && "bg-current",
            )}
          />
        ))}
      </span>
      <span className="sr-only">{t("level")}: </span>
      {low === high
        ? t(`levels.${EXERCISE_LEVELS[low]}`)
        : t("levelRange", {
            from: t(`levels.${EXERCISE_LEVELS[low]}`),
            to: t(`levels.${EXERCISE_LEVELS[high]}`),
          })}
    </span>
  );
}

/** How hard one exercise is. */
export const LevelMark = ({ level }: { level: ExerciseLevel }) => (
  <LevelRange levels={[level]} />
);
