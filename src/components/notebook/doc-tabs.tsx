"use client";

import { Lock, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Dip, INK } from "@/components/profile/folder-tabs";
import type { NotebookPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";

// Darker than the profile's shut tabs: these lie on the desk, not on the paper.
const SHUT =
  "bg-[color-mix(in_oklch,var(--foreground)_24%,var(--background))] text-foreground/80";
// Open and shut tabs are the same size here: only the color tells them apart, so nothing jumps on a switch.
// The curves overlap the tab by 1px (-mr-px, -ml-px): on dense phone screens a seam showed between them.
const DIP = "w-8 transition-colors duration-200 sm:w-14";

/** Open documents as folder tabs; the first sits square on the left, like the editor's. Each carries the private lock. */
export function DocTabs({
  docs,
  current,
  onOpen,
  onClose,
}: {
  docs: NotebookPage[];
  current: string;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
}) {
  const t = useTranslations("notebook.tabs");
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-tab="${current}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current]);
  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={t("label")}
      className="flex items-end gap-10 overflow-x-auto pr-14 [scrollbar-width:none] sm:gap-14"
    >
      {docs.map((doc, i) => {
        const on = doc.id === current;
        return (
          <div
            key={doc.id}
            data-tab={doc.id}
            className={cn(
              // The scroll margin keeps the curve in view when the row scrolls to a tab.
              "group relative flex h-10 shrink-0 scroll-mx-8 items-center gap-1.5 transition-colors duration-200 sm:scroll-mx-14",
              i === 0 && "rounded-tl-xl pl-4",
              i > 0 && "pl-1",
              on ? cn("z-1", INK) : SHUT,
            )}
          >
            {i > 0 && (
              <Dip
                side="left"
                on={on}
                className={cn(DIP, "-mr-px", !on && SHUT)}
              />
            )}
            <Lock
              aria-label={t("private")}
              className="relative size-3 shrink-0 opacity-70"
            />
            <button
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onOpen(doc.id)}
              className={cn(
                "relative h-full max-w-44 truncate font-mono text-xs outline-none focus-visible:underline",
                on ? "font-bold" : "hover:text-foreground",
              )}
            >
              {doc.title || t("untitled")}
            </button>
            {docs.length > 1 && (
              <button
                type="button"
                aria-label={t("close", { title: doc.title })}
                onClick={() => onClose(doc.id)}
                className={cn(
                  "relative grid size-5 place-items-center rounded-xs pointer-coarse:before:absolute pointer-coarse:before:-inset-x-1 pointer-coarse:before:-inset-y-2.5",
                  on
                    ? "hover:bg-background/20"
                    : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-foreground/10 pointer-coarse:opacity-100",
                )}
              >
                <X className="size-3" />
              </button>
            )}
            <Dip
              side="right"
              on={on}
              className={cn(DIP, "-ml-px", !on && SHUT)}
            />
          </div>
        );
      })}
    </div>
  );
}
