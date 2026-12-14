"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { NetworkIcon } from "@/components/profile/network-icon";
import { networkOf, socialHrefs } from "@/components/profile/social-links";
import { cn } from "@/lib/utils";
import { PROFILE } from "./fixtures";
import { Body, COUNTS, TABS, type Tab } from "./shared";

const LINKS = socialHrefs(PROFILE.socialLinks);
const NAME = PROFILE.displayName ?? PROFILE.username;
const SINCE = "Membro desde out. de 2026";

/** E: folder tabs that open onto the work, and a business card for bio and links. */
function Folder() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-3 self-start">
        <div className="background-texture chamfer chamfer-br flex aspect-[1.6] flex-col border-2 border-foreground bg-light p-5 dark:bg-dark book:bg-sepia">
          <p className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">
            Cartão de visita
          </p>
          <p className="mt-3 text-sm leading-relaxed">{PROFILE.bio}</p>
          <ul className="mt-auto flex gap-2 border-t border-foreground pt-3">
            {LINKS.map((l) => (
              <li key={l.network}>
                <a
                  href={l.href}
                  aria-label={`${networkOf(l.network)?.label}: ${l.display}`}
                  title={l.display}
                  className="grid size-8 place-items-center rounded-xs border border-border hover:border-foreground"
                >
                  <NetworkIcon network={l.network} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="font-mono text-xs text-muted-foreground">{SINCE}</p>
      </div>
      <div className="min-w-0">
        <div role="tablist" className="flex items-end gap-1 overflow-x-auto pl-3">
          {TABS.map((t) => {
            const on = tab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t)}
                className={cn(
                  "relative -mb-0.5 flex shrink-0 items-center gap-2 rounded-t-md border-2 border-b-0 border-foreground px-5 font-mono text-xs uppercase tracking-widest",
                  on
                    ? "z-10 h-11 bg-light dark:bg-dark book:bg-sepia"
                    : "h-9 bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
                <span className="tabular-nums opacity-60">{COUNTS[t]}</span>
              </button>
            );
          })}
        </div>
        <div className="background-texture border-2 border-foreground bg-light p-5 dark:bg-dark book:bg-sepia md:p-6">
          <Body tab={tab} minus={1} />
        </div>
      </div>
    </div>
  );
}

/** F: the tabs become a table of contents in the rail, with dotted leaders and counts. */
function Contents() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-8 self-start lg:sticky lg:top-16">
        <p className="text-sm leading-relaxed">{PROFILE.bio}</p>
        <ul className="grid grid-cols-2 gap-px border border-foreground bg-foreground">
          {LINKS.map((l) => (
            <li key={l.network} className="bg-background">
              <a
                href={l.href}
                className="flex h-full flex-col gap-2 p-3 hover:bg-muted"
              >
                <NetworkIcon network={l.network} className="size-5" />
                <span className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                  {networkOf(l.network)?.label}
                </span>
                <span className="truncate text-xs">{l.display}</span>
              </a>
            </li>
          ))}
        </ul>
        <nav aria-label="Sumário">
          <p className="mb-2 border-b-2 border-foreground pb-2 font-mono text-xs font-bold uppercase tracking-widest">
            Sumário
          </p>
          <ul role="tablist" aria-orientation="vertical">
            {TABS.map((t, i) => {
              const on = tab === t;
              return (
                <li key={t}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t)}
                    className={cn(
                      "flex w-full items-baseline gap-2 px-2 py-2 text-left text-sm",
                      on ? "bg-foreground text-background" : "hover:bg-muted",
                    )}
                  >
                    <span className={cn("font-mono text-xs tabular-nums", on ? "text-background/70" : "text-muted-foreground")}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {t}
                    <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-current opacity-40" />
                    <span className="font-mono text-xs tabular-nums">{COUNTS[t]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="font-mono text-xs text-muted-foreground">{SINCE}</p>
      </div>
      <div className="min-w-0">
        <h2 className="mb-6 border-b-2 border-foreground pb-3 font-mono text-3xl font-bold uppercase tracking-tight">
          {tab}
        </h2>
        <Body tab={tab} minus={1} />
      </div>
    </div>
  );
}

/** G: one ruled strip for bio and links; the tabs are counters. */
function Counters() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div>
      <section className="mb-8 flex flex-wrap items-center justify-between gap-6 border-y border-foreground py-4">
        <p className="max-w-2xl text-sm leading-relaxed md:text-base">{PROFILE.bio}</p>
        <ul className="flex gap-2">
          {LINKS.map((l) => (
            <li key={l.network}>
              <a
                href={l.href}
                aria-label={`${networkOf(l.network)?.label}: ${l.display}`}
                title={`${networkOf(l.network)?.label} · ${l.display}`}
                className="grid size-10 place-items-center rounded-xs border border-foreground hover:bg-foreground/10"
              >
                <NetworkIcon network={l.network} className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div role="tablist" className="mb-8 grid grid-cols-2 border-2 border-foreground sm:grid-cols-4">
        {TABS.map((t) => {
          const on = tab === t;
          return (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t)}
              className={cn(
                "flex items-end justify-between gap-3 border-foreground p-4 text-left not-last:border-r max-sm:nth-2:border-r-0 max-sm:nth-[-n+2]:border-b",
                on ? "bg-foreground text-background" : "hover:bg-muted",
              )}
            >
              <span className="font-mono text-xs uppercase tracking-widest">{t}</span>
              <span className={cn("font-pixel text-4xl leading-none tabular-nums", !on && COUNTS[t] === 0 && "text-muted-foreground")}>
                {COUNTS[t]}
              </span>
            </button>
          );
        })}
      </div>
      <Body tab={tab} />
    </div>
  );
}

/** H: links as big rows (link-in-bio), and tabs that stick under the navbar with the name. */
function LinkRows() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-6 self-start">
        <div>
          <h2 className="border-t-2 border-foreground pt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Sobre</h2>
          <p className="mt-3 text-sm leading-relaxed">{PROFILE.bio}</p>
        </div>
        <ul className="flex flex-col gap-2">
          {LINKS.map((l) => (
            <li key={l.network}>
              <a
                href={l.href}
                className="group flex h-12 items-center gap-3 rounded-xs border-2 border-foreground px-3 transition-colors hover:bg-foreground hover:text-background"
              >
                <span className="grid size-7 place-items-center rounded-xs bg-background">
                  <NetworkIcon network={l.network} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="font-mono text-[0.6875rem] uppercase tracking-wider opacity-70">
                    {networkOf(l.network)?.label}
                  </span>
                  <span className="truncate text-sm">{l.display}</span>
                </span>
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <p className="font-mono text-xs text-muted-foreground">{SINCE}</p>
      </div>
      <div className="min-w-0">
        <div className="sticky top-[3.75rem] z-20 -mx-1 mb-8 flex items-center gap-4 border-b-2 border-foreground bg-background px-1 pt-2">
          {/* biome-ignore lint/performance/noImgElement: lab */}
          <img src={PROFILE.avatarUrl ?? ""} alt="" className="mb-2 size-7 rounded-xs object-cover" />
          <span className="mb-2 hidden truncate text-sm font-semibold md:block">{NAME}</span>
          <div role="tablist" className="ml-auto flex gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const on = tab === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(t)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 rounded-t-xs px-3 font-mono text-xs uppercase tracking-widest",
                    on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t}
                  <span className={cn("grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.625rem] tabular-nums", on ? "bg-background text-foreground" : "bg-muted")}>
                    {COUNTS[t]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <Body tab={tab} minus={1} />
      </div>
    </div>
  );
}

export const MORE_VARIANTS = [
  ["E · Pasta e cartão", Folder],
  ["F · Sumário", Contents],
  ["G · Contadores", Counters],
  ["H · Links em linha", LinkRows],
] as const;
