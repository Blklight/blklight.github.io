"use client";

import { Command } from "cmdk";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { foldText } from "@/lib/fold-text";
import { cn } from "@/lib/utils";

export interface Entry {
  id: string;
  title: string;
  hint?: string;
  icon: ReactNode;
  /** Icon tile colors. */
  tile: string;
  keywords?: string[];
  run: () => void;
}

/** cmdk's own filter is fuzzy ("apps" found "Português"): here every typed word must be in the entry. */
export function entryFilter(_id: string, search: string, words: string[] = []) {
  const text = foldText(words.join(" "));
  return foldText(search)
    .split(/\s+/)
    .every((word) => text.includes(word))
    ? 1
    : 0;
}

/** Tailwind's `md`: from here the navbar has room for the bar; below it, `MobileSearch` answers ⌘K. */
export const BAR_FITS = "(min-width: 48rem)";

export const isSearchKey = (e: KeyboardEvent) =>
  (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";

export const TILE_INK = "bg-foreground text-background";
/** The notebook app's color (`app-meta`). */
export const TILE_NOTEBOOK = "bg-bluesky-400 text-dark";

export function Row({
  entry,
  forceMount,
}: {
  entry: Entry;
  /** Found on the server: cmdk must not filter it again. */
  forceMount?: boolean;
}) {
  return (
    <Command.Item
      value={entry.id}
      forceMount={forceMount}
      keywords={[entry.title, ...(entry.keywords ?? [])]}
      onSelect={entry.run}
      className="group/item flex items-center gap-3 px-3 py-2 rounded-xs cursor-pointer outline-none data-[selected=true]:bg-foreground/[0.06]"
    >
      <span
        className={cn(
          "size-8 shrink-0 rounded-xs border border-dark/30 flex items-center justify-center [&_svg]:size-4",
          entry.tile,
        )}
      >
        {entry.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">
          {entry.title}
        </span>
        {entry.hint && (
          <span className="block truncate text-xs text-muted-foreground">
            {entry.hint}
          </span>
        )}
      </span>
      <ArrowRight className="size-4 shrink-0 opacity-0 -translate-x-1 transition-[opacity,translate] group-data-[selected=true]/item:opacity-100 group-data-[selected=true]/item:translate-x-0" />
    </Command.Item>
  );
}

export function Group({
  heading,
  forceMount,
  children,
}: {
  heading: string;
  /** Keep remote results visible; cmdk only counts items it filtered itself. */
  forceMount?: boolean;
  children: ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      forceMount={forceMount}
      className="px-2 pb-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
    >
      {children}
    </Command.Group>
  );
}
