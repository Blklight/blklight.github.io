"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useDeferredValue, useRef, useState } from "react";
import { usePageSearch } from "@/features/notebook/queries";
import { cn } from "@/lib/utils";

/** A field over the tree: from two letters on, the pages found take the tree's place. */
export function PageSearch({
  selected,
  onSelect,
  children,
}: {
  selected?: string;
  onSelect: (id: string) => void;
  /** The tree. */
  children: ReactNode;
}) {
  const t = useTranslations("notebook.search");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim());
  const input = useRef<HTMLInputElement>(null);
  const { data: hits, isError, searching } = usePageSearch(q);

  return (
    <>
      <div className="mt-2 mb-1 flex h-8 items-center gap-2 rounded-xs border border-foreground/30 bg-background/70 px-2 focus-within:border-foreground">
        <Search aria-hidden className="size-3.5 shrink-0 opacity-60" />
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Escape" || !query) return;
            // The first Esc clears the search; the next one closes the drawer.
            e.stopPropagation();
            setQuery("");
          }}
          maxLength={100}
          aria-label={t("label")}
          placeholder={t("label")}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button
            type="button"
            aria-label={t("clear")}
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="grid size-5 shrink-0 place-items-center rounded-xs hover:bg-foreground/10"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {searching && hits ? t("found", { count: hits.length }) : ""}
      </p>
      {!searching ? (
        children
      ) : isError || !hits?.length ? (
        <p className="pt-3 text-sm text-muted-foreground">
          {isError ? t("error") : hits ? t("none") : t("loading")}
        </p>
      ) : (
        <ul aria-label={t("results")}>
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                aria-current={selected === hit.id ? "page" : undefined}
                onClick={() => onSelect(hit.id)}
                className={cn(
                  "flex w-full flex-col gap-1 border-b-2 pt-3 pb-2 text-left outline-none focus-visible:underline",
                  selected === hit.id
                    ? "border-foreground"
                    : "border-foreground/20 hover:border-foreground/50",
                )}
              >
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  {hit.title}
                </span>
                {hit.excerpt && (
                  <span className="line-clamp-3 font-serif text-base leading-snug text-muted-foreground">
                    {hit.excerpt}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
