"use client";

import { ArrowUpRight, StickyNote } from "lucide-react";
import type { ReactNode } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { FILED_LABEL as LABEL, Filed, type NotePaperColor } from "@/components/notebook/filed";
import { cn } from "@/lib/utils";
import type { SOURCES } from "./fixtures";

export { NOTE_PAPER, type NotePaperColor } from "@/components/notebook/filed";

export const SOURCE_PAPER = { article: "amarelo", tutorial: "laranja", project: "magenta" } as const;
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;

type Source = (typeof SOURCES)[number];

/** A passage sent from something read on the platform: the tab names the document and wears its type ink. */
export function SourceBlock({ source, id, onOpen }: { source: Source; id: string; onOpen?: () => void }) {
  const ink = TYPE_THEME[source.type];
  const Icon = ink.icon;
  return (
    <Filed
      id={id}
      color={SOURCE_PAPER[source.type]}
      footer={
        <>
          <span className="normal-case tracking-normal text-dark/75">{source.author}</span>
          <button type="button" onClick={onOpen} className="inline-flex items-center gap-1 underline underline-offset-4 hover:no-underline">
            Abrir no trecho
            <ArrowUpRight className="size-3" />
          </button>
        </>
      }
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
    </Filed>
  );
}

/** A note of your own: tab and body in the same paper, the color you pick. */
export function NoteBlock({ id, title, color, children }: { id?: string; title: string; color: NotePaperColor; children: ReactNode }) {
  return (
    <Filed
      id={id}
      color={color}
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
