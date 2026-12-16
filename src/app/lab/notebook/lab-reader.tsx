"use client";

import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";
import { SOURCES } from "./fixtures";
import { NOTE_PAPER, SOURCE_PAPER } from "./lab-blocks";

const LABEL = "font-mono text-xs uppercase tracking-widest";
// Each document brings its own typography (style.typography); sans is the platform default.
const DOC_FONT = "font-sans";
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;

/**
 * A platform document opened beside the notebook: its own paper (the reader page's), on the reader desk,
 * so the second column reads as somewhere else. Scrolled to the passage, marked in its block's paper.
 */
export function LabReader({ index, onClose }: { index: number; onClose: () => void }) {
  const source = SOURCES[index];
  const ink = TYPE_THEME[source.type];
  const Icon = ink.icon;
  const markRef = useRef<HTMLElement>(null);
  useEffect(() => {
    markRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <section aria-label={`Lendo ${source.doc}`} className="reader-desk flex h-full flex-col rounded-2xl border border-foreground/15">
      <header className="flex items-center justify-between gap-3 border-b border-foreground/15 px-4 py-2.5">
        <span className={cn(LABEL, "flex min-w-0 items-center gap-2 text-muted-foreground")}>
          <span className={cn(ink.solid, "inline-flex shrink-0 items-center gap-1 rounded-xs px-1.5 py-0.5")}>
            <Icon className="size-3" />
            {TYPE_LABEL[source.type]}
          </span>
          <span className="truncate normal-case tracking-normal">Lendo ao lado</span>
        </span>
        <span className="flex shrink-0 items-center gap-1">
          <button type="button" className={cn(LABEL, "inline-flex h-7 items-center gap-1 rounded-xs px-2 hover:bg-foreground/10")}>
            Abrir página
            <ArrowUpRight className="size-3" />
          </button>
          <button type="button" aria-label="Fechar leitura" onClick={onClose} className="grid size-7 place-items-center rounded-xs hover:bg-foreground/10">
            <X className="size-4" />
          </button>
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">
        <PaperSurface
          as="article"
          paperColors={null}
          paperTexture={{ type: "none", opacity: 0 }}
          textureStyle={{}}
          className="bg-background shadow-xl"
          contentClassName="p-8 md:p-10"
        >
          <p className={cn(LABEL, "mb-4 text-muted-foreground")}>
            {source.author} · {Math.max(1, Math.round(source.body.join(" ").split(" ").length / 200))} min de leitura
          </p>
          <h2 className={cn(DOC_FONT, "mb-3 w-full text-3xl font-bold tracking-tight md:text-4xl")}>{source.doc}</h2>
          <div className="mb-6 h-px bg-foreground/20" />
          <div className={cn(DOC_FONT, "doc-prose flex flex-col gap-4")}>
            {source.body.map((para) => {
              const at = para.indexOf(source.quote);
              if (at < 0) return <p key={para}>{para}</p>;
              return (
                <p key={para}>
                  {para.slice(0, at)}
                  <mark ref={markRef} className={cn(NOTE_PAPER[SOURCE_PAPER[source.type]].body, "scroll-my-24 px-0.5 text-dark [box-decoration-break:clone]")}>
                    {source.quote}
                  </mark>
                  {para.slice(at + source.quote.length)}
                </p>
              );
            })}
          </div>
        </PaperSurface>
      </div>
    </section>
  );
}
