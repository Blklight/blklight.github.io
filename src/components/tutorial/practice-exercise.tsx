"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ACTION, type ExerciseProps, SheetCode, WayOn } from "./exercise-sheet";

/** Something to do elsewhere (an editor, a design tool): the reader compares with the expected result and says it is done. */
export function PracticeExercise({
  exercise,
  onSubmit,
  signInHref,
  next,
}: ExerciseProps<"practice">) {
  const t = useTranslations("exercises");
  const { prompt, code, result, resultImageUrl } = exercise.data;
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [finished, setFinished] = useState(false);
  const resultId = useId();
  const hasResult = !!(result || resultImageUrl);

  const finish = async () => {
    setState("sending");
    try {
      await onSubmit({ type: "practice" });
      setState("idle");
      setFinished(true);
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="whitespace-pre-line text-lg leading-relaxed">{prompt}</p>
      <SheetCode code={code} />
      {hasResult && (
        <div className="border border-dashed border-foreground">
          <button
            type="button"
            aria-expanded={shown}
            aria-controls={resultId}
            onClick={() => setShown(!shown)}
            className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left text-sm font-medium hover:bg-foreground/5"
          >
            {shown ? t("hideResult") : t("showResult")}
            <ChevronDown
              aria-hidden
              className={cn(
                "size-4 transition-transform motion-reduce:transition-none",
                shown && "rotate-180",
              )}
            />
          </button>
          <div
            id={resultId}
            hidden={!shown}
            className="space-y-4 border-t border-dashed border-foreground/50 p-4"
          >
            {result && (
              <p className="whitespace-pre-wrap break-words text-sm">
                {result}
              </p>
            )}
            {resultImageUrl && (
              // biome-ignore lint/performance/noImgElement: the author's own address, from any host
              <img
                src={resultImageUrl}
                alt={t("resultImage")}
                className="max-h-96 w-full object-contain"
              />
            )}
          </div>
        </div>
      )}
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {t("error")}
        </p>
      )}
      {exercise.solved ? (
        <WayOn focus={finished}>{next}</WayOn>
      ) : signInHref ? (
        <Button
          nativeButton={false}
          render={<Link href={signInHref} />}
          className={cn(ACTION, "self-start")}
        >
          {t("signInDone")}
        </Button>
      ) : (
        <Button
          onClick={() => void finish()}
          disabled={state === "sending"}
          className={cn(ACTION, "self-start")}
        >
          {t("markDone")}
          <Check aria-hidden />
        </Button>
      )}
    </div>
  );
}
