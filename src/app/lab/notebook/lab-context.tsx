"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { BACKLINKS, OUTLINE, SOURCES } from "./fixtures";

const TABS = ["Ligações", "Fontes", "Sumário"] as const;

function Mention({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\[[^\]]+\]\])/).map((part, i) =>
        part.startsWith("[[") ? (
          <mark key={i} className="bg-primary/15 px-0.5 font-medium text-foreground">
            {part.slice(2, -2)}
          </mark>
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
            className={cn("h-10 border-r border-foreground font-mono text-[0.6875rem] uppercase tracking-widest last:border-r-0", tab === t ? "bg-foreground text-background" : "hover:bg-muted")}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col gap-4 p-4">
        {tab === "Ligações" &&
          BACKLINKS.map((b) => (
            <div key={b.from} className="flex flex-col gap-1">
              <p className="text-sm font-semibold">{b.from}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Mention text={b.text} />
              </p>
            </div>
          ))}
        {tab === "Fontes" &&
          SOURCES.map((s) => (
            <figure key={s.doc} className="flex flex-col gap-2 border-t border-foreground/20 pt-4 first:border-t-0 first:pt-0">
              <figcaption className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold leading-snug">{s.doc}</span>
                <span className="shrink-0 font-mono text-[0.625rem] uppercase tracking-widest text-muted-foreground">{s.type}</span>
              </figcaption>
              <p className="-mt-1 text-xs text-muted-foreground">{s.author}</p>
              <blockquote className="border-l-4 border-cyber-yellow-500 bg-cyber-yellow-500/25 py-1 pl-3 font-serif text-[0.9375rem] leading-snug">{s.quote}</blockquote>
              {s.note && <p className="text-sm italic">{s.note}</p>}
              <button type="button" className="self-start font-mono text-[0.6875rem] uppercase tracking-widest underline underline-offset-4 hover:no-underline">
                Abrir no trecho
              </button>
            </figure>
          ))}
        {tab === "Sumário" && (
          <ol className="flex flex-col gap-2">
            {OUTLINE.map((h, i) => (
              <li key={h} className="flex gap-3 text-sm">
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {h}
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}
