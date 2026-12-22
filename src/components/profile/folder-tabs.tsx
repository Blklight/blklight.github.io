"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { cn } from "@/lib/utils";

export const INK =
  "bg-foreground text-background letterhead-grain-noise letterhead-grain-overlay";
export const SHUT =
  "bg-[color-mix(in_oklch,var(--foreground)_14%,var(--background))] text-muted-foreground";

// The article editor's dip (same path): the tab's top runs flat, then an S down to the edge.
const DIP = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 40' preserveAspectRatio='none'><path d='M0 0C28 0 28 40 56 40H0Z'/></svg>",
)}")`;

export function Dip({
  side,
  on,
  className,
}: {
  side: "left" | "right";
  on: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-y-0",
        on ? cn("w-8 sm:w-14", INK) : cn("w-6 sm:w-12", SHUT),
        side === "left" ? "right-full -scale-x-100" : "left-full",
        className,
      )}
      style={{
        maskImage: DIP,
        WebkitMaskImage: DIP,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }}
    />
  );
}

export interface FolderTab<T extends string> {
  value: T;
  label: string;
  /** Shown in a box after the label; left out while unknown. */
  count?: number;
}

/**
 * Tabs drawn as a folder: the open tab rises out of an ink edge (the article
 * editor's curve), the shut ones sit behind it, and the panel below is the
 * folder's body. The tab row sticks under the navbar.
 */
export function FolderTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  children,
}: {
  tabs: FolderTab<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const tabId = (v: T) => `${id}-tab-${v}`;

  // Tabs also come in later, once known to hold something, and push the open one along.
  // biome-ignore lint/correctness/useExhaustiveDependencies: both move the open tab
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>("[aria-selected=true]");
    if (!list || !tab) return;
    const row = list.getBoundingClientRect();
    const { left, width } = tab.getBoundingClientRect();
    list.scrollLeft += left - row.left - (row.width - width) / 2;
  }, [value, tabs.length]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const edge = { Home: 0, End: tabs.length - 1 }[event.key];
    if (step === undefined && edge === undefined) return;
    event.preventDefault();
    const at = tabs.findIndex((tab) => tab.value === value);
    const next = edge ?? (at + (step as number) + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    listRef.current
      ?.querySelector<HTMLElement>(`#${CSS.escape(tabId(tabs[next].value))}`)
      ?.focus();
  };

  return (
    <div>
      <div className="background-texture sticky top-12 z-20 bg-light pt-2 lg:top-[3.6rem] dark:bg-dark book:bg-sepia">
        <div
          ref={listRef}
          role="tablist"
          aria-label={label}
          onKeyDown={onKeyDown}
          // Padding: the first tab's curve starts past the body's rounded corner.
          className="flex items-end gap-4 overflow-x-auto px-8 [scrollbar-width:none] sm:gap-12 sm:px-[4.5rem]"
        >
          {tabs.map((tab, i) => {
            const on = tab.value === value;
            return (
              <button
                key={tab.value}
                id={tabId(tab.value)}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => onChange(tab.value)}
                className={cn(
                  "relative flex shrink-0 cursor-pointer items-center gap-2 px-1 font-mono text-xs uppercase tracking-wide sm:gap-2.5 sm:tracking-widest outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground",
                  on
                    ? cn("z-1 h-10", INK)
                    : cn("h-8 hover:text-foreground", SHUT),
                )}
              >
                <Dip side="left" on={on} />
                <span
                  aria-hidden
                  className={cn(
                    "relative grid h-5 min-w-5 place-items-center rounded-xs px-1 font-pixel text-sm leading-none tabular-nums",
                    on
                      ? "bg-background/15 text-background"
                      : "bg-foreground/10 text-foreground",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "relative",
                    on ? "font-bold" : "sr-only sm:not-sr-only",
                  )}
                >
                  {tab.label}
                </span>
                {tab.count !== undefined && (
                  <span
                    className={cn(
                      "relative h-5 min-w-5 place-items-center rounded-xs border px-1 text-[0.6875rem] font-bold tabular-nums",
                      on
                        ? "hidden border-background bg-background text-foreground sm:grid"
                        : "hidden border-foreground/40 bg-background text-foreground sm:grid",
                    )}
                  >
                    {tab.count}
                  </span>
                )}
                <Dip side="right" on={on} />
              </button>
            );
          })}
        </div>
        <div className={cn("relative h-2.5 sm:rounded-t-[10px]", INK)} />
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={tabId(value)}
        className="background-texture relative rounded-b-2xl border-2 border-t-0 border-foreground bg-light p-5 shadow-[inset_0_14px_14px_-12px_rgb(0_0_0/0.3)] md:p-7 dark:bg-dark book:bg-sepia"
      >
        {children}
      </div>
    </div>
  );
}
