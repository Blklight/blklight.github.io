"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  createContext,
  type ReactNode,
  Suspense,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { DossierBody, DossierSheetData } from "@/features/dossier/types";
import { cn } from "@/lib/utils";

/** For what the open document puts beside itself (a tutorial's exercises), in place of the index and the notes. */
export const BesideContext = createContext<{
  slot: HTMLElement | null;
  setOpen: (open: boolean) => void;
}>({ slot: null, setOpen: () => {} });

function Opened({
  promise,
  children,
}: {
  promise: Promise<DossierBody>;
  children: (body: DossierBody) => ReactNode;
}) {
  return children(use(promise));
}

export function BodySkeleton({ sheet }: { sheet: DossierSheetData }) {
  const t = useTranslations("trail");
  return (
    <div aria-busy="true" className="space-y-6">
      <output className="sr-only">{t("loadingDocument")}</output>
      {sheet.headings.map((h) => (
        <div key={h.id} className="space-y-2">
          <p
            className={cn(
              "font-semibold text-muted-foreground/60",
              h.level === 2 ? "text-2xl" : "text-xl",
            )}
          >
            {h.text}
          </p>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}

/**
 * Reading mode: the document in the page flow (the page scrolls), centered
 * like an article (same 720px paper), leaving the left column to the index.
 * Not a dialog.
 * `bodyPromise` must be stable per sheet (cached loader), since `use()` suspends on it.
 */
export function DossierFocus({
  sheet,
  bodyPromise,
  renderDocument,
  onClose,
  aside,
  actions,
  besideOpen,
  onBesideChange,
}: {
  sheet: DossierSheetData;
  bodyPromise: Promise<DossierBody>;
  /** The whole paper; without a body while it loads. */
  renderDocument: (body?: DossierBody) => ReactNode;
  onClose: () => void;
  /** Right column, next to the document; gets the document's root element. */
  aside?: (root: HTMLElement | null) => ReactNode;
  /** Extra buttons next to the one that goes back to the folder. */
  actions?: ReactNode;
  /** The document opened something beside itself: it shares the width half and half, or covers a narrow screen. */
  besideOpen: boolean;
  onBesideChange: (open: boolean) => void;
}) {
  const t = useTranslations("trail");
  const paperRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const beside = useMemo(
    () => ({ slot, setOpen: onBesideChange }),
    [slot, onBesideChange],
  );

  useEffect(() => {
    window.scrollTo({ top: 0 });
    paperRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className={cn(
        "relative grid gap-8 pb-24",
        besideOpen
          ? "z-[110] lg:z-10 lg:grid-cols-[repeat(2,minmax(0,48rem))] lg:justify-center lg:gap-x-6 lg:px-6"
          : "z-10 lg:grid-cols-[minmax(20rem,1fr)_minmax(0,45rem)_minmax(0,1fr)]",
      )}
    >
      {/* The index's column: the dossier pins it there (DossierDock). */}
      <div aria-hidden className={cn("hidden", !besideOpen && "lg:block")} />
      <div className="min-w-0 px-4 lg:px-0">
        <div className="sticky top-12 z-20 flex justify-end pt-6 pb-3 lg:top-[3.5625rem]">
          <div className="flex gap-2">
            {actions}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 bg-foreground px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-widest text-background shadow-md hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" aria-hidden />
              {t("backToFolder")}
              <kbd className="hidden opacity-60 sm:inline">Esc</kbd>
            </button>
          </div>
        </div>
        <section
          ref={paperRef}
          aria-label={sheet.title}
          tabIndex={-1}
          className="focus:outline-none"
        >
          <div ref={setRoot}>
            <Suspense fallback={renderDocument()}>
              <BesideContext value={beside}>
                <Opened promise={bodyPromise}>{renderDocument}</Opened>
              </BesideContext>
            </Suspense>
          </div>
        </section>
      </div>
      <div className={cn("relative min-w-0", besideOpen && "hidden")}>
        {aside?.(root)}
      </div>
      <div
        ref={setSlot}
        className={
          besideOpen
            ? "fixed inset-0 z-30 bg-background p-3 lg:sticky lg:inset-auto lg:top-[4.5rem] lg:mt-6 lg:h-[calc(100svh-6rem)] lg:bg-transparent lg:p-0"
            : "hidden"
        }
      />
    </div>
  );
}
