"use client";

import { Lock, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Dip, INK, SHUT } from "@/components/profile/folder-tabs";
import type { NotebookPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";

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
      className="flex items-end gap-10 overflow-x-auto pr-12 [scrollbar-width:none] sm:gap-14"
    >
      {docs.map((doc, i) => {
        const on = doc.id === current;
        return (
          <div
            key={doc.id}
            data-tab={doc.id}
            className={cn(
              "group relative flex shrink-0 items-center gap-1.5",
              i === 0 && "rounded-tl-xl pl-4",
              i > 0 && "pl-1",
              on ? cn("z-1 h-10", INK) : cn("h-8", SHUT),
            )}
          >
            {i > 0 && <Dip side="left" on={on} />}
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
                "relative max-w-44 truncate font-mono text-xs outline-none focus-visible:underline",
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
                  "relative grid size-5 place-items-center rounded-xs",
                  on
                    ? "hover:bg-background/20"
                    : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-foreground/10",
                )}
              >
                <X className="size-3" />
              </button>
            )}
            <Dip side="right" on={on} />
          </div>
        );
      })}
    </div>
  );
}
