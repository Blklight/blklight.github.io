"use client";

import { ArrowRight, Info } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { chamferButtonVariants } from "@/components/ui/chamfer-button";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useHasApp } from "@/features/apps/queries";
import { cn } from "@/lib/utils";

type AppCopy = "invoices.app" | "contracts.app";

/** A platform app's screens: without `slug` active, point to the apps page. */
export function AppGate({
  slug,
  copy,
  children,
}: {
  slug: string;
  copy: AppCopy;
  children: React.ReactNode;
}) {
  const t = useTranslations(copy);
  const has = useHasApp(slug);
  if (has === null) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  if (has) return <>{children}</>;
  return <AppActivate copy={copy} />;
}

/** `inline`: inside a page that already has its h1 and padding. */
export function AppActivate({
  copy,
  inline = false,
}: {
  copy: AppCopy;
  inline?: boolean;
}) {
  const t = useTranslations(copy);
  const Heading = inline ? "h2" : "h1";
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col items-start gap-4",
        !inline && "px-4 py-10 md:px-8",
      )}
    >
      <p className={EYEBROW}>{t("eyebrow")}</p>
      <Heading
        className={cn(
          "font-mono font-bold uppercase tracking-tight leading-[0.95]",
          inline ? "text-2xl" : "text-3xl md:text-4xl",
        )}
      >
        {t("title")}
      </Heading>
      <p className="text-muted-foreground">{t("lead")}</p>
      {t.has("invite") && (
        <p className="text-sm text-muted-foreground">{t("invite")}</p>
      )}
      <Link href="/account/apps" className={PRIMARY}>
        {t("cta")}
        <PrimaryArrow />
      </Link>
    </div>
  );
}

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

/** Same shell as /dashboard and /account: textured grid paper under the navbar. */
export function InvoicesShell({ children }: { children: React.ReactNode }) {
  usePrimaryEnter();
  return (
    <RequireAuth>
      <div className="print:hidden">
        <Navbar />
      </div>
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)] print:![background:none] print:min-h-0">
        <TextureOverlay
          texture="grid"
          className="mix-blend-overlay print:hidden"
        />
        <div className="relative z-10">
          <AppGate slug="invoices" copy="invoices.app">
            {children}
          </AppGate>
        </div>
      </section>
    </RequireAuth>
  );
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

export function PageHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end mb-10 print:hidden">
      <div className="min-w-0">
        <div className={EYEBROW}>{eyebrow}</div>
        <h1 className="mt-2 font-mono text-4xl md:text-5xl font-bold uppercase tracking-tight leading-[0.95] wrap-anywhere text-balance">
          {title}
        </h1>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}

export function SectionTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "font-mono text-base font-bold uppercase tracking-wide pb-2 mb-4 border-b-2 border-foreground",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/** "i" button that explains a field; keyboard and touch reach it like any button. */
export function InfoHint({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations("invoices.hint");
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={t("about", { label })}
            className={cn(
              "inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:text-foreground align-middle",
              className,
            )}
          />
        }
      >
        <Info className="size-3.5" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{children}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Form card with a floating tag centered on its top edge ("01 · CLIENTE E PROJETO"),
 * drawn as a Blklight label, and the static `shadow-pop-bl-static` block shadow.
 */
export function Panel({
  index,
  title,
  hint,
  children,
}: {
  /** Step number ("01"); only form panels carry one, since only there order matters. */
  index?: string;
  title: string;
  /** Help text for the "i" inside the tag. */
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="shadow-pop-bl-static relative mt-3 mr-2 border border-foreground bg-light px-4 pt-7 pb-4 [--shadow-pop-color:var(--foreground)] background-texture dark:bg-dark book:bg-sepia md:px-5">
      <h2 className="absolute top-0 left-4 z-10 flex -translate-y-1/2 items-center gap-2 rounded-xs bg-foreground px-2 py-1 font-mono text-xs leading-none uppercase tracking-wider text-background">
        {index && <span className="opacity-60">{index}</span>}
        {title}
        {hint && (
          <InfoHint
            label={title}
            className="-my-1 text-background/70 hover:text-background"
          >
            {hint}
          </InfoHint>
        )}
      </h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
