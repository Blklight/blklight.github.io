"use client";

import { ArrowRight, Info } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { chamferButtonVariants } from "@/components/ui/chamfer-button";
import { ChamferPop } from "@/components/ui/chamfer-pop";
import { FilletCard } from "@/components/ui/fillet-card";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useHasApp } from "@/features/apps/queries";
import { cn } from "@/lib/utils";

/** The tool is the "invoices" platform app: without it active, point to the apps page. */
function AppGate({ children }: { children: React.ReactNode }) {
  const t = useTranslations("invoices.app");
  const has = useHasApp("invoices");
  if (has === null) return null;
  if (has) return <>{children}</>;
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 py-16">
      <p className={EYEBROW}>{t("eyebrow")}</p>
      <h1 className="font-mono text-3xl md:text-4xl font-bold uppercase tracking-tight leading-[0.95]">
        {t("title")}
      </h1>
      <p className="text-muted-foreground">{t("lead")}</p>
      <Link href="/conta/apps" className={PRIMARY}>
        {t("cta")}
        <PrimaryArrow />
      </Link>
    </div>
  );
}

/** Same shell as /dashboard and /conta: textured grid paper under the navbar. */
export function InvoicesShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div className="print:hidden">
        <Navbar />
      </div>
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)] print:bg-transparent print:min-h-0">
        <TextureOverlay
          texture="grid"
          className="mix-blend-overlay print:hidden"
        />
        <div className="relative z-10">
          <AppGate>{children}</AppGate>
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
}: {
  label: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("invoices.hint");
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={t("about", { label })}
            className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hover:text-foreground align-middle"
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
 * Form card with a floating tag on its top edge ("01 · CLIENTE E PROJETO"),
 * as in the original tool, drawn as a Blklight label. The tag lives outside
 * the FilletCard because its clip-path would cut anything that overflows.
 */
export function Panel({
  index,
  title,
  hint,
  children,
}: {
  /** Step number ("01"); only form panels carry one, since only there order matters. */
  index?: string;
  title: React.ReactNode;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="relative pt-3">
      <header className="absolute top-0 left-4 z-10 flex items-center gap-1.5">
        <h2 className="flex items-center gap-2 rounded-xs bg-foreground px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-background">
          {index && <span className="opacity-60">{index}</span>}
          {title}
        </h2>
        {hint && <span className="rounded-full bg-background">{hint}</span>}
      </header>
      <ChamferPop
        variant="static"
        corners={["tr"]}
        fillet={{ radius: 4 }}
        offset={4}
        className="mr-1"
      >
        <FilletCard
          corners={["tr"]}
          size="md"
          radius={4}
          className="bg-light dark:bg-dark book:bg-sepia background-texture px-4 pt-6 pb-4 md:px-5"
        >
          <div className="flex flex-col gap-4">{children}</div>
        </FilletCard>
      </ChamferPop>
    </section>
  );
}
