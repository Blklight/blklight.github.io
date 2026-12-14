"use client";

import { ArrowUpRight, Lock } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { FRAME } from "@/components/reader/code-frame";
import { CodeLines } from "@/components/reader/code-lines";
import { childrenOf } from "@/features/notebook/tree-model";
import { highlightCode } from "@/lib/highlighter";
import { cn } from "@/lib/utils";
import { CELLS, type LabPage } from "./fixtures";

export type SubpageLook = "line" | "card";
export type BodyLook = "text" | "cells";

const LABEL = "font-mono text-xs uppercase tracking-widest";

function Subpages({ pages, parent, look, onOpen }: { pages: LabPage[]; parent: string; look: SubpageLook; onOpen: (id: string) => void }) {
  const kids = childrenOf(pages, parent);
  if (!kids.length) return null;
  const inside = (id: string) => childrenOf(pages, id).length;
  if (look === "line")
    return (
      <ul className="my-8 flex flex-col border-y border-foreground/20">
        {kids.map((p) => (
          <li key={p.id} className="border-b border-foreground/10 last:border-b-0">
            <button type="button" onClick={() => onOpen(p.id)} className="group flex w-full items-baseline gap-3 py-2.5 text-left">
              <span className="font-medium underline decoration-foreground/30 underline-offset-4 group-hover:decoration-foreground">{p.title}</span>
              {inside(p.id) > 0 && <span className={cn(LABEL, "text-muted-foreground")}>+{inside(p.id)}</span>}
              <ArrowUpRight className="ml-auto size-4 shrink-0 self-center opacity-50 transition-opacity group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <ul className="my-8 grid gap-4 sm:grid-cols-2">
      {kids.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(p.id)}
            className="group flex h-full w-full flex-col gap-2 rounded-xs border border-foreground bg-background p-4 text-left transition-[transform,box-shadow] duration-200 ease-out hover:translate-x-1 hover:-translate-y-1 hover:shadow-[-1px_1px,-2px_2px,-3px_3px,-4px_4px] motion-reduce:transition-none"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="text-base font-semibold leading-snug">{p.title}</span>
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
            </span>
            <span className="line-clamp-2 font-serif text-base leading-snug text-muted-foreground">{p.excerpt}</span>
            <span className={cn(LABEL, "mt-auto pt-2 text-muted-foreground")}>
              {inside(p.id) > 0 ? `${inside(p.id)} ${inside(p.id) === 1 ? "página" : "páginas"} dentro · ` : ""}editada {p.edited}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function useHighlighted(code: string, language: string) {
  const [lines, setLines] = useState<ReactNode[] | null>(null);
  useEffect(() => {
    let live = true;
    highlightCode(code, language).then((l) => live && setLines(l));
    return () => {
      live = false;
    };
  }, [code, language]);
  return lines;
}

function Code({ body, lang, output }: { body: string; lang: string; output: string }) {
  const lines = useHighlighted(body, lang);
  return (
    <div className={cn(FRAME.shell, "my-0 min-w-0")}>
      <div className={FRAME.header}>
        <span className={FRAME.label}>{lang}</span>
      </div>
      <pre className={cn(FRAME.panel, "overflow-x-auto")}>
        <code className="grid">
          <CodeLines code={body} language={lang} highlighted={lines} />
        </code>
      </pre>
      <div className={FRAME.header}>
        <span className={FRAME.label}>Saída</span>
      </div>
      <pre className={cn(FRAME.panel, "overflow-x-auto font-mono")}>{output}</pre>
    </div>
  );
}

function Cells({ on }: { on: boolean }) {
  const [active, setActive] = useState(1);
  let run = 0;
  return (
    <div className={cn("my-6 flex flex-col", on ? "gap-1" : "gap-5")}>
      {CELLS.map((cell, i) => {
        const n = cell.kind === "code" ? ++run : undefined;
        const body = cell.kind === "code" ? <Code body={cell.body} lang={cell.lang} output={cell.output} /> : <p className="doc-prose font-serif">{cell.body}</p>;
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed fixture list
        if (!on) return <div key={i}>{body}</div>;
        return (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed fixture list
            key={i}
            role="group"
            aria-label={`Célula ${i + 1}`}
            tabIndex={0}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={cn(
              "grid grid-cols-[2.25rem_minmax(0,1fr)] gap-2 rounded-xs p-2 outline-none ring-inset transition-shadow md:grid-cols-[3rem_minmax(0,1fr)] md:gap-3",
              active === i ? "ring-1 ring-foreground" : "hover:ring-1 hover:ring-foreground/20",
            )}
          >
            <span className="flex items-start justify-end pt-2.5">
              {n !== undefined && (
                <span className={cn("rounded-xs px-1 font-mono text-xs tabular-nums", active === i ? "bg-foreground text-background" : "text-muted-foreground")}>[{n}]</span>
              )}
            </span>
            {body}
          </div>
        );
      })}
    </div>
  );
}

export function LabPageView({ pages, page, subLook, bodyLook, onOpen }: { pages: LabPage[]; page: LabPage; subLook: SubpageLook; bodyLook: BodyLook; onOpen: (id: string) => void }) {
  return (
    <article className="background-texture border-2 border-foreground bg-light dark:bg-dark">
      <div className={cn(LABEL, "letterhead-grain-noise letterhead-grain-overlay flex items-center justify-between gap-4 bg-foreground px-5 py-2 text-background md:px-12")}>
        <span className="flex items-center gap-2">
          <Lock className="size-3.5" />
          Página privada
        </span>
        <span>Editada {page.edited}</span>
      </div>
      <div className="px-5 py-8 md:px-12 md:py-12">
        <h1 className="font-serif text-4xl leading-[1.05] text-balance md:text-5xl">{page.title}</h1>
        <p className="doc-prose mt-5 max-w-prose font-serif">{page.excerpt}</p>
        <Subpages pages={pages} parent={page.id} look={subLook} onOpen={onOpen} />
        <h2 className="mt-12 font-serif text-2xl md:text-3xl">Exemplo em código</h2>
        <Cells on={bodyLook === "cells"} />
      </div>
    </article>
  );
}
