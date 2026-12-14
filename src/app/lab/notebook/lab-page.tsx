"use client";

import { ArrowUpRight, Clock, Lock, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from "@/components/ui/code-block";
import { CodeLines } from "@/components/reader/code-lines";
import { Dip, INK, SHUT } from "@/components/profile/folder-tabs";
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
    <CodeBlock className="bg-background">
      <CodeBlockHeader>
        <CodeBlockTitle className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{lang}</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockActions>
        <CodeBlockCopyButton value={body} />
      </CodeBlockActions>
      <CodeBlockContent>
        <CodeLines code={body} language={lang} highlighted={lines} />
      </CodeBlockContent>
      <div className="flex min-w-0 items-baseline gap-3 border-t border-input px-4 py-3 font-mono text-sm">
        <span className="shrink-0 text-xs uppercase tracking-widest text-muted-foreground">Saída</span>
        <pre className="min-w-0 overflow-x-auto">{output}</pre>
      </div>
    </CodeBlock>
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

type ViewProps = {
  pages: LabPage[];
  page: LabPage;
  open: string[];
  subLook: SubpageLook;
  bodyLook: BodyLook;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
};

/** Open documents as folder tabs; the first tab is the notebook's own, square on the left like the editor's. */
function DocTabs({ pages, page, open, onOpen, onClose }: Pick<ViewProps, "pages" | "page" | "open" | "onOpen" | "onClose">) {
  const docs = open.map((id) => pages.find((p) => p.id === id)).filter((p): p is LabPage => !!p);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [page.id]);
  return (
    <div className="background-texture sticky top-[4.25rem] z-20 bg-light dark:bg-dark">
      <div className="flex items-end">
        <div className={cn(INK, LABEL, "relative z-2 flex h-12 shrink-0 items-center gap-2 rounded-tl-xl px-4")}>
          <Lock className="size-3.5" />
          <span className="hidden sm:inline">Privado</span>
        </div>
        <div ref={listRef} role="tablist" aria-label="Documentos abertos" className="flex min-w-0 flex-1 items-end gap-10 overflow-x-auto pl-12 pr-4 [scrollbar-width:none] sm:gap-14 sm:pl-16">
          {docs.map((doc) => {
            const on = doc.id === page.id;
            return (
              <div key={doc.id} className={cn("group relative flex shrink-0 items-center", on ? cn("z-1 h-10", INK) : cn("h-8", SHUT))}>
                <Dip side="left" on={on} />
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onOpen(doc.id)}
                  className={cn("relative max-w-44 truncate px-1 font-mono text-xs outline-none focus-visible:underline", on ? "font-bold" : "hover:text-foreground")}
                >
                  {doc.title}
                </button>
                {docs.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Fechar ${doc.title}`}
                    onClick={() => onClose(doc.id)}
                    className={cn("relative grid size-5 place-items-center rounded-xs", on ? "hover:bg-background/20" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-foreground/10")}
                  >
                    <X className="size-3" />
                  </button>
                )}
                <Dip side="right" on={on} />
              </div>
            );
          })}
        </div>
      </div>
      <div className={cn("h-2.5", INK)} />
    </div>
  );
}

export function LabPageView({ pages, page, open, subLook, bodyLook, onOpen, onClose }: ViewProps) {
  return (
    <article className="mx-auto w-full max-w-[56rem]">
      <DocTabs pages={pages} page={page} open={open} onOpen={onOpen} onClose={onClose} />
      <div className="background-texture relative rounded-b-2xl border-2 border-t-0 border-foreground bg-light px-5 py-8 dark:bg-dark md:px-12 md:py-12">
        <div className="pointer-events-none sticky top-36 z-10 hidden h-0 items-start justify-end md:flex">
          <span className={cn(LABEL, "flex items-center gap-1.5 rounded-xs border border-foreground/20 bg-background/80 px-2 py-1 text-muted-foreground backdrop-blur-sm")}>
            <Clock className="size-3" />
            Editada {page.edited}
          </span>
        </div>
        <h1 className="font-serif md:max-w-[calc(100%-11rem)] text-4xl leading-[1.05] text-balance md:text-5xl">{page.title}</h1>
        <p className={cn(LABEL, "mt-3 flex items-center gap-1.5 text-muted-foreground md:hidden")}>
          <Clock className="size-3" />
          Editada {page.edited}
        </p>
        <p className="doc-prose mt-5 max-w-prose font-serif">{page.excerpt}</p>
        <Subpages pages={pages} parent={page.id} look={subLook} onOpen={onOpen} />
        <h2 className="mt-12 font-serif text-2xl md:text-3xl">Exemplo em código</h2>
        <Cells on={bodyLook === "cells"} />
      </div>
    </article>
  );
}
