"use client";

import { ArrowUpRight, StickyNote } from "lucide-react";
import type { ReactNode } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";
import type { SOURCES } from "./fixtures";

/** Same S-curve as the folder tabs: the tab's top runs flat, then drops to the body. */
const DIP = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 40' preserveAspectRatio='none'><path d='M0 0C28 0 28 40 56 40H0Z'/></svg>",
)}")`;

/** Paper colors: fixed light stock with ink text in every theme, like the reading notes. */
export const NOTE_PAPER = {
  amarelo: "bg-cyber-yellow-100",
  laranja: "bg-orange-100",
  magenta: "bg-magenta-100",
  azul: "bg-bluesky-100",
  violeta: "bg-blklight-200",
} as const;
export type NotePaperColor = keyof typeof NOTE_PAPER;

const SOURCE_PAPER = { article: NOTE_PAPER.amarelo, tutorial: NOTE_PAPER.laranja, project: NOTE_PAPER.magenta } as const;
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;
const LABEL = "font-mono text-xs uppercase tracking-widest";

/** A block filed like a folder: a tab on top with what it is, the colored body with the content. */
function Filed({ id, tab, tabClass, paper, children }: { id?: string; tab: ReactNode; tabClass: string; paper: string; children: ReactNode }) {
  return (
    <section id={id} className="my-8 scroll-mt-24 text-dark">
      <div className="flex items-end">
        <div className={cn(LABEL, tabClass, "background-texture relative flex h-8 min-w-0 items-center gap-1.5 rounded-t-lg pr-1 pl-3")}>{tab}</div>
        <span aria-hidden className={cn(tabClass, "background-texture -ml-px h-8 w-8 shrink-0")} style={{ maskImage: DIP, WebkitMaskImage: DIP, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
      </div>
      <div className={cn(paper, "background-texture rounded-tr-lg rounded-b-lg px-5 py-4 md:px-6")}>{children}</div>
    </section>
  );
}

type Source = (typeof SOURCES)[number];

/** A passage sent from something read on the platform: the tab names the document and wears its type ink. */
export function SourceBlock({ source, id }: { source: Source; id: string }) {
  const ink = TYPE_THEME[source.type];
  const Icon = ink.icon;
  return (
    <Filed
      id={id}
      tabClass={ink.solid}
      paper={SOURCE_PAPER[source.type]}
      tab={
        <>
          <Icon className="size-3.5 shrink-0" />
          <span className="shrink-0 font-bold">{TYPE_LABEL[source.type]}</span>
          <span className="truncate normal-case tracking-normal">· {source.doc}</span>
        </>
      }
    >
      <blockquote className="doc-prose font-serif">“{source.quote}”</blockquote>
      {source.note && <p className="mt-3 border-t border-dark/15 pt-3 text-sm">{source.note}</p>}
      <p className={cn(LABEL, "mt-4 flex flex-wrap items-center justify-between gap-2 text-dark/75")}>
        <span className="normal-case tracking-normal">{source.author}</span>
        <button type="button" className="inline-flex items-center gap-1 text-dark underline underline-offset-4 hover:no-underline">
          Abrir no trecho
          <ArrowUpRight className="size-3" />
        </button>
      </p>
    </Filed>
  );
}

/** A note of your own: tab and body in the same paper, the color you pick. */
export function NoteBlock({ title, color, children }: { title: string; color: NotePaperColor; children: ReactNode }) {
  return (
    <Filed
      tabClass={NOTE_PAPER[color]}
      paper={NOTE_PAPER[color]}
      tab={
        <>
          <StickyNote className="size-3.5 shrink-0" />
          <span className="truncate font-bold">{title}</span>
        </>
      }
    >
      <div className="doc-prose font-serif">{children}</div>
    </Filed>
  );
}
