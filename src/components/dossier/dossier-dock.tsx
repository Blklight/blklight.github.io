"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { IndexTab } from "./dossier-sidebar";
import { EASE, TURN_MS } from "./stack-pose";

export type DockState = "away" | "tab" | "open";

const PLACE: Record<DockState, string> = {
  away: "translateX(calc(-100% - 4rem))",
  // Past the page frame, so the whole tab shows.
  tab: "translateX(calc(-100% + 0.5rem))",
  open: "translateX(0.5rem)",
};

/**
 * The index at the left of the screen, once the first turned sheet covers its
 * place in the cover. Put away, only its tab shows. `onToggle` is absent while
 * reading, where it stays open without the tab.
 */
export function DossierDock({
  state,
  onToggle,
  onDismiss,
  className,
  children,
}: {
  state: DockState;
  onToggle?: () => void;
  /** Escape or a click outside; absent when there is room to leave it open. */
  onDismiss?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const dismissable = state === "open" && !!onDismiss;

  useEffect(() => {
    if (!dismissable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      dismiss.current?.();
      ref.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) dismiss.current?.();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [dismissable]);

  return (
    <div
      ref={ref}
      aria-hidden={state === "away" ? true : undefined}
      inert={state === "away" ? true : undefined}
      className={cn(
        "drop-shadow-[0_2px_5px_rgb(0_0_0/0.4)] fixed top-[calc(3.5625rem+0.5rem)] bottom-4 left-0 z-20 motion-reduce:!transition-none",
        className,
      )}
      style={{
        transform: PLACE[state],
        transition: `transform ${TURN_MS}ms ${EASE}`,
      }}
    >
      <div
        className="h-full"
        aria-hidden={state === "open" ? undefined : true}
        inert={state === "open" ? undefined : true}
      >
        {children}
      </div>
      {onToggle && <IndexTab expanded={state === "open"} onToggle={onToggle} />}
    </div>
  );
}
