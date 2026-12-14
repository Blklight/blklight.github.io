"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { Dip, INK } from "@/components/profile/folder-tabs";
import { cn } from "@/lib/utils";
import { SOURCES } from "./fixtures";
import { NOTE_PAPER, SOURCE_PAPER } from "./lab-blocks";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;

/** The source opened beside the notebook page, scrolled to the passage, which is marked in its block's paper. */
export function LabReader({ index, onClose }: { index: number; onClose: () => void }) {
  const source = SOURCES[index];
  const ink = TYPE_THEME[source.type];
  const Icon = ink.icon;
  const markRef = useRef<HTMLElement>(null);
  useEffect(() => {
    markRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <section aria-label={`Lendo ${source.doc}`} className="flex max-h-full flex-col">
      <div className="flex">
        <div className={cn("relative flex h-10 min-w-0 items-center gap-1.5 rounded-tl-xl pl-4", INK)}>
          <Icon className="relative size-3.5 shrink-0" />
          <span className={cn(LABEL, "relative shrink-0 font-bold")}>{TYPE_LABEL[source.type]}</span>
          <span className="relative truncate font-mono text-xs">· {source.doc}</span>
          <button type="button" aria-label="Fechar leitura" onClick={onClose} className="relative grid size-6 shrink-0 place-items-center rounded-xs hover:bg-background/20">
            <X className="size-3.5" />
          </button>
          <Dip side="right" on />
        </div>
      </div>
      <div className="background-texture min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-tr-2xl rounded-b-2xl border border-foreground bg-light px-5 py-8 dark:bg-dark md:px-10 md:py-10">
        <p className={cn(LABEL, "text-muted-foreground")}>{source.author}</p>
        <h2 className="mt-2 font-serif text-3xl leading-tight text-balance md:text-4xl">{source.doc}</h2>
        <div className="mt-6 flex flex-col gap-4">
          {source.body.map((para) => {
            const at = para.indexOf(source.quote);
            if (at < 0)
              return (
                <p key={para} className="doc-prose max-w-prose font-serif">
                  {para}
                </p>
              );
            return (
              <p key={para} className="doc-prose max-w-prose font-serif">
                {para.slice(0, at)}
                <mark ref={markRef} className={cn(NOTE_PAPER[SOURCE_PAPER[source.type]].body, "scroll-my-24 px-0.5 text-dark [box-decoration-break:clone]")}>
                  {source.quote}
                </mark>
                {para.slice(at + source.quote.length)}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
