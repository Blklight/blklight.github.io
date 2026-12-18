"use client";

import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { chamferButtonVariants } from "@/components/ui/chamfer-button";
import { cn } from "@/lib/utils";

/** A screen that saves by itself: where its last change is. */
export type SaveState = "saved" | "pending" | "saving" | "error";

const CONTROL =
  "input,textarea,select,button,a,[contenteditable=true],[role=combobox],[role=listbox],[role=menu],[role=dialog],[role=alertdialog]";

/** DESIGN.md: Enter triggers the screen's primary (`data-primary`) when focus isn't on a control. */
export function usePrimaryEnter() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key !== "Enter" ||
        e.defaultPrevented ||
        e.repeat ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        (e.target instanceof Element && e.target.closest(CONTROL))
      )
        return;
      const primary = document.querySelector<HTMLButtonElement>(
        "button[data-primary]:not(:disabled)",
      );
      if (!primary) return;
      e.preventDefault();
      primary.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
}

export const CTA =
  "group font-mono text-xs uppercase tracking-wider rounded-xs";
export const EYEBROW =
  "font-mono text-xs uppercase tracking-wider text-muted-foreground";

/** The one primary action per screen (DESIGN.md): dark ChamferButton, arrow, mono label. */
export const PRIMARY = cn(
  chamferButtonVariants({ size: "lg", corner: "br" }),
  "group h-10 px-5 bg-foreground text-background hover:bg-foreground/85 font-mono text-xs uppercase tracking-wider",
);

export function PrimaryArrow() {
  return (
    <ArrowRight
      aria-hidden
      className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
    />
  );
}

export type Status = { text: string; tone: "ok" | "error" } | null;

/** Status after an action, read out by `ActionStatus` (DESIGN.md: aria-live, not a toast). */
export function useActionStatus() {
  const [status, setStatus] = useState<Status>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const announce = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    clearTimeout(timer.current);
    setStatus({ text, tone });
    timer.current = setTimeout(() => setStatus(null), 6000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [status, announce] as const;
}

export function ActionStatus({
  status,
  className,
}: {
  status: Status;
  className?: string;
}) {
  return (
    <output
      aria-live="polite"
      className={cn(
        "block font-mono text-xs",
        status?.tone === "error"
          ? "text-crimson-600 dark:text-crimson-400"
          : "text-muted-foreground",
        className,
      )}
    >
      {status?.text}
    </output>
  );
}
