"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { useState } from "react";
import { childrenOf } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import { CELLS, type LabPage } from "./fixtures";

export type SubpageLook = "line" | "card";
export type BodyLook = "text" | "cells";

function Subpages({ pages, parent, look, onOpen }: { pages: LabPage[]; parent: string; look: SubpageLook; onOpen: (id: string) => void }) {
  const kids = childrenOf(pages, parent);
  if (!kids.length) return null;
  if (look === "line")
    return (
      <ul className="my-6 flex flex-col">
        {kids.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p.id)} className="group flex w-full items-center gap-2 py-1 text-left">
              <FileText className="size-4 shrink-0 opacity-60" />
              <span className="font-medium underline decoration-foreground/30 underline-offset-4 group-hover:decoration-foreground">{p.title}</span>
              {childrenOf(pages, p.id).length > 0 && <span className="font-mono text-xs text-muted-foreground tabular-nums">+{childrenOf(pages, p.id).length}</span>}
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <ul className="my-6 grid gap-3 sm:grid-cols-2">
      {kids.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => onOpen(p.id)} className="group flex h-full w-full flex-col gap-2 border-2 border-foreground bg-background p-3 text-left transition-transform hover:-translate-y-0.5">
            <span className="flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">
              <span>Página{childrenOf(pages, p.id).length > 0 && ` · ${childrenOf(pages, p.id).length} dentro`}</span>
              <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="font-semibold leading-snug">{p.title}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Cells({ on }: { on: boolean }) {
  const [active, setActive] = useState(1);
  let run = 0;
  return (
    <div className={cn("my-8 flex flex-col", on ? "gap-2" : "gap-4")}>
      {CELLS.map((cell, i) => {
        const n = cell.kind === "code" ? ++run : undefined;
        const body =
          cell.kind === "code" ? (
            <div className="flex flex-col">
              <pre className="overflow-x-auto border border-foreground/20 bg-muted/60 p-3 font-mono text-[0.8125rem] leading-relaxed">{cell.body}</pre>
              {on ? (
                <div className="flex">
                  <pre className="flex-1 overflow-x-auto border-x border-b border-foreground/20 px-3 py-2 font-mono text-[0.8125rem]">{cell.output}</pre>
                </div>
              ) : (
                <pre className="mt-1 font-mono text-[0.8125rem] text-muted-foreground">→ {cell.output}</pre>
              )}
            </div>
          ) : (
            <p className="leading-relaxed">{cell.body}</p>
          );
        if (!on) return <div key={i}>{body}</div>;
        return (
          <div
            key={i}
            role="group"
            aria-label={`Célula ${i + 1}`}
            tabIndex={0}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={cn("grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 border-l-4 py-1 pr-2 outline-none", active === i ? "border-primary bg-primary/5" : "border-transparent hover:border-foreground/20")}
          >
            <span className="pt-3 text-right font-mono text-xs text-muted-foreground tabular-nums">{n ? `[${n}]` : ""}</span>
            {body}
          </div>
        );
      })}
    </div>
  );
}

export function LabPageView({ pages, page, subLook, bodyLook, onOpen }: { pages: LabPage[]; page: LabPage; subLook: SubpageLook; bodyLook: BodyLook; onOpen: (id: string) => void }) {
  return (
    <article className="background-texture border-2 border-foreground bg-light px-5 py-8 dark:bg-dark md:px-12 md:py-12">
      <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">Página privada · editada {page.edited}</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-balance md:text-5xl">{page.title}</h1>
      <p className="mt-6 max-w-prose text-lg leading-relaxed">{page.excerpt}</p>
      <Subpages pages={pages} parent={page.id} look={subLook} onOpen={onOpen} />
      <h2 className="mt-10 font-serif text-2xl">Exemplo em código</h2>
      <Cells on={bodyLook === "cells"} />
    </article>
  );
}
