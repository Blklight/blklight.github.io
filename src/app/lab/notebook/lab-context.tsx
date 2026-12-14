"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";
import { BACKLINKS, OUTLINE, SOURCES } from "./fixtures";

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
          SOURCES.map((s) => {
            const ink = TYPE_THEME[s.type];
            const Icon = ink.icon;
            return (
              <figure key={s.doc} className="flex flex-col gap-3 border-b border-foreground/15 px-4 py-4 last:border-b-0">
                <figcaption className="flex flex-col gap-1.5">
                  <span className={cn(LABEL, ink.solid, "inline-flex items-center gap-1.5 self-start rounded-xs px-1.5 py-0.5 ring-1 ring-foreground ring-inset")}>
                    <Icon className="size-3" />
                    {TYPE_LABEL[s.type]}
                  </span>
                  <span className="text-sm font-semibold leading-snug">{s.doc}</span>
                  <span className="text-xs text-muted-foreground">{s.author}</span>
                </figcaption>
                <blockquote className="font-serif text-base leading-relaxed">
                  <mark className={cn(ink.wash, "box-decoration-clone px-0.5 text-foreground")}>{s.quote}</mark>
                </blockquote>
                {s.note && <p className="text-sm">{s.note}</p>}
                <button type="button" className={cn(LABEL, "inline-flex items-center gap-1 self-start underline underline-offset-4 hover:no-underline")}>
                  Abrir no trecho
                  <ArrowUpRight className="size-3" />
                </button>
              </figure>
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
