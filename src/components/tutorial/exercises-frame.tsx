"use client";

import { PencilRuler, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";

export const LABEL = "font-mono text-xs uppercase tracking-widest";

/** The column beside a tutorial's text, for its reader and its author: a desk holding one sheet at a time. */
export function ExercisesFrame({
  title,
  asWritten,
  meta,
  onClose,
  footer,
  children,
}: {
  title?: string;
  /** The title is a name someone gave, so it keeps its capitals. */
  asWritten?: boolean;
  meta?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const t = useTranslations("exercises");
  const name = title ?? t("title");
  const root = useRef<HTMLElement>(null);

  // The column opens away from the button that opened it: take the keyboard there.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={name}
      className="reader-desk flex h-full flex-col rounded-2xl border border-foreground/15 outline-none"
    >
      <header className="flex items-center gap-3 border-b border-foreground/15 px-4 py-2.5">
        <span
          className={cn(
            LABEL,
            typeTheme("tutorial").solid,
            "inline-flex min-w-0 items-center gap-1.5 rounded-xs px-2 py-1",
            asWritten && "normal-case",
          )}
        >
          <PencilRuler aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{name}</span>
        </span>
        <span className={cn(LABEL, "min-w-0 truncate text-muted-foreground")}>
          {meta}
        </span>
        <button
          type="button"
          aria-label={t("close")}
          onClick={onClose}
          className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-xs hover:bg-foreground/10"
        >
          <X aria-hidden className="size-4" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 [scrollbar-width:thin]">
        {children}
      </div>
      {footer && (
        <footer className="border-t border-foreground/15 px-3 py-2.5">
          {footer}
        </footer>
      )}
    </section>
  );
}

/** The paper an exercise is printed on. */
export function ExercisePaper({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "border border-foreground bg-background p-5 shadow-xl md:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}
