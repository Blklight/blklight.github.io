"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";
import { BACKLINKS, NOTES, OUTLINE, SOURCES } from "./fixtures";
import { NOTE_PAPER, SOURCE_PAPER } from "./lab-blocks";

const TABS = ["Ligações", "Fontes", "Sumário"] as const;
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;
const LABEL = "font-mono text-xs uppercase tracking-widest";

function Mention({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\[[^\]]+\]\])/).map((part, i) =>
        part.startsWith("[[") ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: split parts are positional
          <span key={i} className="font-semibold text-foreground underline decoration-foreground/40 underline-offset-4">
            {part.slice(2, -2)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Right panel in the spirit of un.ms/research: what points here, what was read, where you are. */
export function LabContext() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Fontes");
  const count = { Ligações: BACKLINKS.length, Fontes: SOURCES.length, Sumário: OUTLINE.length };
  return (
    <aside className="flex flex-col border-2 border-foreground bg-background">
      <div role="tablist" aria-label="Contexto da página" className="grid grid-cols-3 border-b-2 border-foreground">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(LABEL, "flex h-10 items-center justify-center gap-1.5 border-r border-foreground last:border-r-0", tab === t ? "bg-foreground text-background" : "hover:bg-muted")}
          >
            {t}
            <span className="tabular-nums opacity-60">{count[t]}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab} className="flex flex-col">
        {tab === "Ligações" &&
          BACKLINKS.map((b) => (
            <button key={b.from} type="button" className="group flex flex-col gap-1.5 border-b border-foreground/15 px-4 py-4 text-left last:border-b-0 hover:bg-muted">
              <span className="flex items-center justify-between text-sm font-semibold">
                {b.from}
                <ArrowUpRight className="size-3.5 opacity-50 group-hover:opacity-100" />
              </span>
              <span className="font-serif text-base leading-snug text-muted-foreground">
                <Mention text={b.text} />
              </span>
            </button>
          ))}
        {tab === "Fontes" &&
          SOURCES.map((s, i) => {
            const ink = TYPE_THEME[s.type];
            const Icon = ink.icon;
            return (
              <button
                key={s.doc}
                type="button"
                onClick={() => document.getElementById(`fonte-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="group flex flex-col gap-1.5 border-b border-foreground/15 px-4 py-3.5 text-left last:border-b-0 hover:bg-muted"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={cn(LABEL, ink.solid, "inline-flex items-center gap-1.5 rounded-xs px-1.5 py-0.5 ring-1 ring-foreground ring-inset")}>
                    <Icon className="size-3" />
                    {TYPE_LABEL[s.type]}
                  </span>
                  <span className="text-xs text-muted-foreground">{s.author}</span>
                </span>
                <span className="text-sm font-semibold leading-snug">{s.doc}</span>
                <span className="line-clamp-2 font-serif text-base leading-snug text-muted-foreground">“{s.quote}”</span>
              </button>
            );
          })}
        {tab === "Sumário" && (
          <ol className="flex flex-col px-2 py-2">
            {OUTLINE.map((h) => (
              <li key={h}>
                <a href="#" className="block rounded-xs px-2 py-1.5 text-sm hover:bg-muted">
                  {h}
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}

const TILT = ["-rotate-1", "rotate-[0.6deg]", "-rotate-[0.4deg]", "rotate-1", "-rotate-[0.8deg]"];

/** The right column as a stack of post-its: one per source and note on the page, in its block's paper. Click goes to the block. */
export function LabPostits() {
  const items = [
    ...SOURCES.map((s, i) => ({ id: `fonte-${i}`, color: SOURCE_PAPER[s.type], label: TYPE_LABEL[s.type], title: s.doc, text: s.note ?? s.quote })),
    ...NOTES.map((n) => ({ id: n.id, color: n.color, label: n.title, title: null, text: n.body })),
  ];
  return (
    <aside aria-label="Anotações da página" className="flex flex-col gap-4 px-2 pt-2">
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          onClick={() => document.getElementById(it.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className={cn(
            NOTE_PAPER[it.color].body,
            TILT[i % TILT.length],
            "background-texture flex flex-col gap-1.5 p-4 pt-3 text-left text-dark shadow-[2px_4px_10px_rgb(0_0_0/0.18)] transition-transform duration-200 ease-out hover:rotate-0 hover:-translate-y-0.5 motion-reduce:transition-none",
          )}
        >
          <span className={cn(LABEL, "font-bold text-dark/75")}>{it.label}</span>
          {it.title && <span className="text-sm font-semibold leading-snug">{it.title}</span>}
          <span className="font-serif text-base leading-snug">{it.text}</span>
        </button>
      ))}
    </aside>
  );
}
