"use client";

import { useState } from "react";
import { NetworkIcon } from "@/components/profile/network-icon";
import { networkOf, socialHrefs } from "@/components/profile/social-links";
import { cn } from "@/lib/utils";
import { PROFILE } from "./fixtures";
import { Body, COUNTS, TABS, type Tab } from "./shared";

const LINKS = socialHrefs(PROFILE.socialLinks);
const JOB = PROFILE.experiences[0];
const pad = (i: number) => String(i + 1).padStart(2, "0");

type TabProps = { tab: Tab; setTab: (t: Tab) => void };

const INK = "bg-foreground text-background letterhead-grain-noise letterhead-grain-overlay";
// The article editor's dip (same path): the tab's top runs flat, then an S down to the edge.
const DIP = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 40' preserveAspectRatio='none'><path d='M0 0C28 0 28 40 56 40H0Z'/></svg>",
)}")`;
const SHUT = "bg-muted text-muted-foreground";
const Dip = ({ side, on }: { side: "left" | "right"; on: boolean }) => (
  <span
    aria-hidden
    className={cn("absolute inset-y-0", on ? cn("w-8 sm:w-14", INK) : cn("w-6 sm:w-12", SHUT), side === "left" ? "right-full -scale-x-100" : "left-full")}
    style={{ maskImage: DIP, WebkitMaskImage: DIP, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
  />
);

/** Folder tabs after the article editor's header: the open tab rises out of an ink edge into the folder's body. */
function FolderTabs({ tab, setTab, children }: TabProps & { children: React.ReactNode }) {
  return (
    <div>
      <div className="sticky top-[3.75rem] z-20 bg-background pt-2">
        <div role="tablist" className="flex items-end gap-6 overflow-x-auto [scrollbar-width:none] px-11 sm:gap-12 sm:px-[4.5rem]">
          {TABS.map((t, i) => {
            const on = tab === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t)}
                className={cn(
                  "group relative flex shrink-0 items-center gap-2.5 px-1 font-mono text-xs uppercase tracking-widest",
                  on ? cn("z-1 h-10", INK) : cn("h-8 hover:text-foreground", SHUT),
                )}
              >
                <Dip side="left" on={on} />
                <span
                  className={cn(
                    "relative grid h-5 min-w-5 place-items-center rounded-xs px-1 font-pixel text-sm leading-none tabular-nums",
                    on ? "bg-background/15 text-background" : "bg-foreground/10 text-foreground",
                  )}
                >
                  {pad(i)}
                </span>
                <span className={cn("relative", on ? "font-bold" : "sr-only sm:not-sr-only")}>{t}</span>
                <span
                  className={cn(
                    "relative h-5 min-w-5 place-items-center rounded-xs border px-1 text-[0.6875rem] font-bold tabular-nums",
                    on ? "grid" : "hidden sm:grid",
                    on ? "border-background bg-background text-foreground" : "border-foreground/40 bg-background text-foreground",
                  )}
                >
                  {COUNTS[t]}
                </span>
                <Dip side="right" on={on} />
              </button>
            );
          })}
        </div>
        <div className={cn("relative h-2.5 rounded-t-[10px]", INK)} />
      </div>
      <div
        role="tabpanel"
        aria-label={tab}
        className="relative rounded-b-2xl border-2 border-t-0 border-foreground bg-light bg-[radial-gradient(color-mix(in_oklch,var(--foreground)_16%,transparent)_1px,transparent_1.5px)] bg-size-[18px_18px] p-5 shadow-[inset_0_14px_14px_-12px_rgb(0_0_0/0.3)] md:p-7 dark:bg-dark book:bg-sepia"
      >
        {children}
      </div>
    </div>
  );
}

/** From G: tabs as counters. */
function CounterTabs({ tab, setTab }: TabProps) {
  return (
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
  );
}

/** From F: tabs as a table of contents. */
function Contents({ tab, setTab }: TabProps) {
  return (
    <ul role="tablist" aria-orientation="vertical" className="-mx-2">
      {TABS.map((t, i) => {
        const on = tab === t;
        return (
          <li key={t}>
            <button
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t)}
              className={cn("flex w-full items-baseline gap-2 px-2 py-1.5 text-left text-sm", on ? "bg-foreground text-background" : "hover:bg-muted")}
            >
              <span className={cn("font-mono text-xs tabular-nums", on ? "text-background/70" : "text-muted-foreground")}>{pad(i)}</span>
              {t}
              <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-current opacity-40" />
              <span className="font-mono text-xs tabular-nums">{COUNTS[t]}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** From C: the bio as a serif lede, links listed beside it. */
function Lede() {
  return (
    <section className="mb-10 grid gap-8 border-y-2 border-foreground py-8 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
      <p className="max-w-3xl font-serif text-2xl leading-snug text-balance md:text-3xl">{PROFILE.bio}</p>
      <div className="flex flex-col gap-4 md:border-l md:border-foreground md:pl-8">
        <LinkList labels />
        <p className="mt-auto font-mono text-xs text-muted-foreground">
          {JOB.title} · {JOB.company}
        </p>
      </div>
    </section>
  );
}

function LinkList({ labels = false }: { labels?: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {LINKS.map((l) => (
        <li key={l.network}>
          <a href={l.href} className="flex items-center gap-2.5 text-sm underline-offset-4 hover:underline">
            <NetworkIcon network={l.network} />
            {labels && <span className="w-20 shrink-0 font-mono text-xs uppercase tracking-wider text-muted-foreground">{networkOf(l.network)?.label}</span>}
            <span className="truncate">{l.display}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** From B: the author's sheet, with numbered rows. */
function SheetRail({ extra }: { extra?: [string, React.ReactNode] }) {
  const rows: [string, React.ReactNode][] = [
    ["Sobre", <p key="b" className="text-sm leading-relaxed">{PROFILE.bio}</p>],
    ["Links", <LinkList key="l" />],
    [
      "Agora",
      <div key="j" className="text-sm">
        <p className="font-semibold">{JOB.title}</p>
        <p className="text-muted-foreground">
          {JOB.company} · desde {JOB.start.slice(0, 4)}
        </p>
      </div>,
    ],
    ...(extra ? [extra] : []),
  ];
  return (
    <aside className="background-texture self-start border-2 border-foreground bg-light dark:bg-dark book:bg-sepia lg:sticky lg:top-16">
      <div className="letterhead-grain-noise letterhead-grain-overlay flex justify-between bg-foreground px-4 py-2 font-mono text-xs uppercase tracking-widest text-background">
        <span>Ficha do usuário</span>
        <span>@{PROFILE.username}</span>
      </div>
      {rows.map(([title, body], i) => (
        <section key={title} className="border-t border-foreground px-4 py-4 first-of-type:border-t-0">
          <h2 className="mb-2 flex items-baseline gap-2 font-mono text-xs font-bold uppercase tracking-wider">
            <span className="font-normal text-muted-foreground tabular-nums">{pad(i)}</span>
            {title}
          </h2>
          {body}
        </section>
      ))}
    </aside>
  );
}

const RAIL = "grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]";

/** I: B + F. The sheet holds the contents; the work gets a big title. */
function SheetContents() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className={RAIL}>
      <SheetRail extra={["Sumário", <Contents key="s" tab={tab} setTab={setTab} />]} />
      <div className="min-w-0">
        <h2 className="mb-6 border-b-2 border-foreground pb-3 font-mono text-3xl font-bold uppercase tracking-tight">{tab}</h2>
        <Body tab={tab} minus={1} />
      </div>
    </div>
  );
}

/** J: B + H. The sheet beside the sticky bar. */
function SheetBar() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className={RAIL}>
      <SheetRail />
      <div className="min-w-0">
        <FolderTabs tab={tab} setTab={setTab}>
          <Body tab={tab} minus={1} />
        </FolderTabs>
      </div>
    </div>
  );
}

/** K: C + G. The lede, then counters, full width. */
function LedeCounters() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div>
      <Lede />
      <CounterTabs tab={tab} setTab={setTab} />
      <Body tab={tab} />
    </div>
  );
}

/** L: C + H. The lede, then the sticky bar, full width. */
function LedeBar() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div>
      <Lede />
      <FolderTabs tab={tab} setTab={setTab}>
        <Body tab={tab} />
      </FolderTabs>
    </div>
  );
}

export const COMBO_VARIANTS = [
  ["I · Ficha + sumário", SheetContents],
  ["J · Ficha + barra", SheetBar],
  ["K · Destaque + contadores", LedeCounters],
  ["L · Destaque + barra", LedeBar],
] as const;
