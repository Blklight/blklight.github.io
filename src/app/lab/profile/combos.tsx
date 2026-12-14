"use client";

import { useState } from "react";
import { NetworkIcon } from "@/components/profile/network-icon";
import { networkOf, socialHrefs } from "@/components/profile/social-links";
import { cn } from "@/lib/utils";
import { PROFILE } from "./fixtures";
import { Body, COUNTS, TABS, type Tab } from "./shared";

const LINKS = socialHrefs(PROFILE.socialLinks);
const NAME = PROFILE.displayName ?? PROFILE.username;
const JOB = PROFILE.experiences[0];
const pad = (i: number) => String(i + 1).padStart(2, "0");

type TabProps = { tab: Tab; setTab: (t: Tab) => void };

const INK = "bg-foreground text-background letterhead-grain-noise letterhead-grain-overlay";
// Same S-curve as the article editor's paper header: low on the left, rising into the tab.
const SHOULDER = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 40' preserveAspectRatio='none'><path d='M0 40C10 40 10 0 20 0V40Z'/></svg>",
)}")`;

const Shoulder = ({ side }: { side: "left" | "right" }) => (
  <span
    aria-hidden
    className={cn("absolute bottom-0 h-full w-5", INK, side === "left" ? "-left-5" : "-right-5 -scale-x-100")}
    style={{ maskImage: SHOULDER, WebkitMaskImage: SHOULDER, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
  />
);

/** From H, as a folder: the open tab rises out of an ink edge, like the article editor's paper header. */
function StickyTabs({ tab, setTab }: TabProps) {
  return (
    <div className="sticky top-[3.75rem] z-20 mb-8 bg-background pt-2">
      <div className="flex items-end gap-4">
        {/* biome-ignore lint/performance/noImgElement: lab */}
        <img src={PROFILE.avatarUrl ?? ""} alt="" className="mb-2 size-7 rounded-xs object-cover" />
        <span className="mb-2.5 hidden truncate text-sm font-semibold md:block">{NAME}</span>
        <div role="tablist" className="ml-auto flex items-end gap-6 overflow-x-auto px-5">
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
                  "relative flex h-10 shrink-0 items-center gap-2 rounded-t-lg px-4 font-mono text-xs uppercase tracking-widest",
                  on ? INK : "text-muted-foreground hover:text-foreground",
                )}
              >
                {on && <Shoulder side="left" />}
                <span className="relative">{t}</span>
                <span
                  className={cn(
                    "relative grid h-4 min-w-4 place-items-center rounded-full px-1 text-[0.625rem] tabular-nums",
                    on ? "bg-background text-foreground" : "bg-muted",
                  )}
                >
                  {COUNTS[t]}
                </span>
                {on && <Shoulder side="right" />}
              </button>
            );
          })}
        </div>
      </div>
      <div className={cn("h-2 rounded-t-xs", INK)} />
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
        <span>Ficha do autor</span>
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

const RAIL = "grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]";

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
        <StickyTabs tab={tab} setTab={setTab} />
        <Body tab={tab} minus={1} />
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
      <StickyTabs tab={tab} setTab={setTab} />
      <Body tab={tab} />
    </div>
  );
}

export const COMBO_VARIANTS = [
  ["I · Ficha + sumário", SheetContents],
  ["J · Ficha + barra", SheetBar],
  ["K · Destaque + contadores", LedeCounters],
  ["L · Destaque + barra", LedeBar],
] as const;
