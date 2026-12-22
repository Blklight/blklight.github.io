import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { MIN_QUESTIONS } from "@/features/assessment/grade";
import { isConflict } from "@/features/assessment/queries";
import { ExercisePaper } from "./exercises-frame";

/** Whether the tutorial is practice or worth a grade, with what that asks of its exercises. */
export function GradingSwitch({
  enabled,
  quizzes,
  practices,
  onChange,
}: {
  enabled: boolean;
  quizzes: number;
  practices: number;
  onChange: (enabled: boolean) => Promise<unknown>;
}) {
  const t = useTranslations("assessment.author");
  const id = useId();
  const [state, setState] = useState<"idle" | "saving" | "locked" | "failed">(
    "idle",
  );
  const change = async (next: boolean) => {
    setState("saving");
    try {
      await onChange(next);
      setState("idle");
    } catch (error) {
      setState(isConflict(error) ? "locked" : "failed");
    }
  };
  return (
    <ExercisePaper className="mb-3 p-4 md:p-4">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="cursor-pointer text-sm font-semibold">
          {t("switch")}
        </label>
        <Switch
          id={id}
          aria-describedby={`${id}-hint`}
          checked={enabled}
          disabled={state === "saving"}
          onCheckedChange={(next) => void change(next)}
        />
      </div>
      <div
        id={`${id}-hint`}
        className="mt-1 space-y-1 text-xs text-muted-foreground"
      >
        <p>{t(enabled ? "on" : "off")}</p>
        {enabled && quizzes < MIN_QUESTIONS && (
          <p className="font-semibold text-foreground">
            {t("missing", {
              count: MIN_QUESTIONS - quizzes,
              min: MIN_QUESTIONS,
            })}
          </p>
        )}
        {enabled && practices > 0 && (
          <p className="font-semibold text-foreground">
            {t("practices", { count: practices })}
          </p>
        )}
      </div>
      {(state === "locked" || state === "failed") && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {t(state)}
        </p>
      )}
    </ExercisePaper>
  );
}
