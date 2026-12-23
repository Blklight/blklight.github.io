"use client";

import { Command } from "cmdk";
import { Search, SunMoon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import {
  BAR_FITS,
  entryFilter,
  isSearchKey,
} from "@/components/command-menu-parts";
import { CommandResults } from "@/components/command-results";
import { Kbd } from "@/components/ui/kbd";
import { useCommandSearch } from "@/components/use-command-search";
import { useNotebookTree } from "@/features/notebook/queries";
import { routeCrumbs } from "@/lib/route-crumbs";
import { cn } from "@/lib/utils";

/**
 * Command bar in the navbar: reads like a browser address bar (the current
 * path, e.g. /feed) and, on focus or ⌘K, turns into a search with
 * the results panel attached below. Same entries as the old ⌘K palette.
 */
export function CommandBar({ className }: { className?: string }) {
  const t = useTranslations("commandBar");
  const tRoute = useTranslations("routes");
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useCommandSearch({
    open,
    rootRef,
    onClose: () => {
      setOpen(false);
      inputRef.current?.blur();
    },
  });
  const { query, setQuery, hasNotebook, marked, setMarked, keepMark, close } =
    search;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isSearchKey(e) && window.matchMedia(BAR_FITS).matches) {
        e.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, setQuery]);

  const pageId = pathname.match(/^\/notebook\/([^/]+)$/)?.[1];
  const tree = useNotebookTree(hasNotebook && !!pageId);
  const pageTitle = tree.data?.find((page) => page.id === pageId)?.title;
  const crumbs = [
    ...routeCrumbs(pathname).map((crumb) =>
      "key" in crumb ? tRoute(crumb.key) : crumb.text,
    ),
    ...(pageTitle ? [pageTitle] : []),
  ];

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <Command
        loop
        filter={entryFilter}
        value={marked}
        onValueChange={setMarked}
        label={t("label")}
        onPointerMove={keepMark}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) keepMark();
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
      >
        <div
          className={cn(
            "relative flex h-8 items-center gap-2 rounded-xs border bg-background/70 px-3 transition-colors",
            open
              ? "border-foreground"
              : "border-border hover:border-foreground/60",
          )}
        >
          <Search
            className="size-3.5 shrink-0 text-muted-foreground"
            aria-hidden
          />
          <Command.Input
            ref={inputRef}
            value={query}
            onValueChange={setQuery}
            onFocus={() => setOpen(true)}
            placeholder={open ? t("placeholder") : ""}
            aria-label={t("label")}
            className="peer h-full w-full min-w-0 bg-transparent font-mono text-xs outline-none placeholder:text-muted-foreground"
          />
          {!open && !query && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-8 right-14 flex items-center truncate font-mono text-xs"
            >
              <span className="truncate text-muted-foreground">
                {crumbs.slice(0, -1).map((label) => `${label} / `)}
                <span className="text-foreground">{crumbs.at(-1)}</span>
              </span>
            </span>
          )}
          <Kbd className="hidden sm:inline-flex border">
            {open ? "esc" : "⌘K"}
          </Kbd>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-x-0 top-full z-[120] mt-0.5 overflow-hidden rounded-xs border border-foreground bg-popover text-popover-foreground background-texture"
            >
              <CommandResults
                search={search}
                className="max-h-[min(60vh,26rem)]"
              />
              <div className="hidden sm:flex items-center gap-4 px-4 py-2 border-t border-border font-mono text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Kbd className="border">↑</Kbd>
                  <Kbd className="border">↓</Kbd> {t("navigate")}
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd className="border">↵</Kbd> {t("open")}
                </span>
                <span className="flex items-center gap-1.5">
                  <Kbd className="border">esc</Kbd> {t("close")}
                </span>
                <span className="ml-auto flex items-center gap-1.5">
                  <SunMoon className="size-3.5" aria-hidden /> Blklight
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Command>
    </div>
  );
}
