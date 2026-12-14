"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BACKLINKS, NOTES, OUTLINE, SOURCES } from "./fixtures";
import { NOTE_PAPER, SOURCE_PAPER } from "./lab-blocks";

const TABS = ["Anotações", "Ligações", "Sumário"] as const;
const TYPE_LABEL = { article: "Artigo", tutorial: "Tutorial", project: "Projeto" } as const;
const LABEL = "font-mono text-xs uppercase tracking-widest";
const TILT = ["-rotate-1", "rotate-[0.6deg]", "-rotate-[0.4deg]", "rotate-1", "-rotate-[0.8deg]"];

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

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

/** The page's sources and notes as post-its, in their block's paper. Click goes to the block. */
function Postits() {
  const items = [
    ...SOURCES.map((s, i) => ({ id: `fonte-${i}`, color: SOURCE_PAPER[s.type], label: TYPE_LABEL[s.type], title: s.doc as string | null, text: s.note ?? s.quote })),
    ...NOTES.map((n) => ({ id: n.id, color: n.color, label: n.title, title: null, text: n.body })),
  ];
  return (
    <div className="flex flex-col gap-4 p-4">
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          onClick={() => goTo(it.id)}
          className={cn(
            NOTE_PAPER[it.color].body,
            TILT[i % TILT.length],
            "background-texture flex flex-col gap-1.5 p-4 pt-3 text-left text-dark shadow-[2px_4px_10px_rgb(0_0_0/0.18)] transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:rotate-0 motion-reduce:transition-none",
          )}
        >
          <span className={cn(LABEL, "font-bold text-dark/75")}>{it.label}</span>
          {it.title && <span className="text-sm font-semibold leading-snug">{it.title}</span>}
          <span className="font-serif text-base leading-snug">{it.text}</span>
        </button>
      ))}
    </div>
  );
}

/** Right drawer, set like the dossier's memo: post-its of the page, what points here, where you are. */
export function LabContext() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Anotações");
  const count = { Anotações: SOURCES.length + NOTES.length, Ligações: BACKLINKS.length, Sumário: OUTLINE.length };
  return (
    <div className="flex flex-col">
      <div role="tablist" aria-label="Contexto da página" className="flex gap-4 px-5 pt-6">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(LABEL, "flex items-baseline gap-1.5 border-b-2 pb-1", tab === t ? "border-foreground font-bold" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t}
            <span className="tabular-nums opacity-60">{count[t]}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab} className="flex flex-col">
        {tab === "Anotações" && <Postits />}
        {tab === "Ligações" && (
          <div className="flex flex-col px-5 pt-2">
            {BACKLINKS.map((b) => (
              <button key={b.from} type="button" className="group flex flex-col gap-1.5 border-b-2 border-foreground/20 py-3 text-left hover:border-foreground/50">
                <span className="flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider">
                  {b.from}
                  <ArrowUpRight className="size-3.5 opacity-50 group-hover:opacity-100" />
                </span>
                <span className="font-serif text-base leading-snug text-muted-foreground">
                  <Mention text={b.text} />
                </span>
              </button>
            ))}
          </div>
        )}
        {tab === "Sumário" && (
          <ol className="flex flex-col px-5 pt-2 font-mono text-xs uppercase tracking-wider">
            {OUTLINE.map((h, i) => (
              <li key={h}>
                <a href="#" className="flex gap-2 border-b-2 border-foreground/20 pt-3 pb-1 text-foreground/75 hover:border-foreground/50">
                  <span className="w-6 text-muted-foreground">{i + 1}.</span>
                  {h}
                </a>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
