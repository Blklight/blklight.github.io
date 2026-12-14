"use client";

import { useState } from "react";
import { NetworkIcon } from "@/components/profile/network-icon";
import { ProfileAbout } from "@/components/profile/profile-about";
import { ProfileHeader } from "@/components/profile/profile-header";
import { networkOf, socialHrefs } from "@/components/profile/social-links";
import { cn } from "@/lib/utils";
import { PROFILE } from "./fixtures";
import { COMBO_VARIANTS } from "./combos";
import { MORE_VARIANTS } from "./more";
import { Body, JOINED, period, TABS, type Tab, Tabs } from "./shared";

/** A: today's page: rail on the left, line tabs on the right. */
function Current() {
  const [tab, setTab] = useState<Tab>("Documentos");
  return (
    <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <ProfileAbout profile={PROFILE} joined={JOINED} />
      <div className="min-w-0">
        <Tabs value={tab} onChange={setTab} />
        <Body tab={tab} minus={1} />
      </div>
    </div>
  );
}

/** B: the rail as an author's sheet (same family as the account sheet), boxed numbered tabs. */
function Sheet() {
  const [tab, setTab] = useState<Tab>("Documentos");
  const links = socialHrefs(PROFILE.socialLinks);
  const job = PROFILE.experiences[0];
  const rows: [string, React.ReactNode][] = [
    ["Sobre", <p key="b" className="text-sm leading-relaxed">{PROFILE.bio}</p>],
    [
      "Links",
      <ul key="l" className="flex flex-col gap-2">
        {links.map((l) => (
          <li key={l.network}>
            <a href={l.href} className="flex items-center gap-2 text-sm underline-offset-4 hover:underline">
              <NetworkIcon network={l.network} />
              <span className="truncate">{l.display}</span>
            </a>
          </li>
        ))}
      </ul>,
    ],
    [
      "Agora",
      <div key="j" className="text-sm">
        <p className="font-semibold">{job.title}</p>
        <p className="text-muted-foreground">{job.company} · desde {job.start.slice(0, 4)}</p>
      </div>,
    ],
    [
      "Números",
      <dl key="n" className="grid grid-cols-3 gap-2 text-center">
        {[["6", "textos"], ["360", "curtidas"], ["2026", "membro"]].map(([v, k]) => (
          <div key={k}>
            <dt className="sr-only">{k}</dt>
            <dd className="font-pixel text-2xl leading-none">{v}</dd>
            <dd className="mt-1 font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">{k}</dd>
          </div>
        ))}
      </dl>,
    ],
  ];
  return (
    <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
      <aside className="background-texture self-start border-2 border-foreground bg-light dark:bg-dark book:bg-sepia lg:sticky lg:top-16">
        <div className="letterhead-grain-noise letterhead-grain-overlay flex justify-between bg-foreground px-4 py-2 font-mono text-xs uppercase tracking-widest text-background">
          <span>Ficha do usuário</span>
          <span>@{PROFILE.username}</span>
        </div>
        {rows.map(([title, body], i) => (
          <section key={title} className="border-t border-foreground px-4 py-4 first-of-type:border-t-0">
            <h2 className="mb-2 flex items-baseline gap-2 font-mono text-xs font-bold uppercase tracking-wider">
              <span className="font-normal text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {title}
            </h2>
            {body}
          </section>
        ))}
      </aside>
      <div className="min-w-0">
        <Tabs value={tab} onChange={setTab} boxed />
        <Body tab={tab} minus={1} />
      </div>
    </div>
  );
}

/** C: no rail; the bio as a lede with links beside it, then full-width work. */
function Lede() {
  const [tab, setTab] = useState<Tab>("Documentos");
  const links = socialHrefs(PROFILE.socialLinks);
  return (
    <div>
      <section className="mb-12 grid gap-8 border-y-2 border-foreground py-8 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <p className="max-w-3xl font-serif text-2xl leading-snug text-balance md:text-3xl">{PROFILE.bio}</p>
        <div className="flex flex-col gap-4 md:border-l md:border-foreground md:pl-8">
          <ul className="flex flex-col gap-2">
            {links.map((l) => (
              <li key={l.network}>
                <a href={l.href} className="flex items-center gap-2.5 text-sm underline-offset-4 hover:underline">
                  <NetworkIcon network={l.network} />
                  <span className="w-20 shrink-0 font-mono text-xs uppercase tracking-wider text-muted-foreground">{networkOf(l.network)?.label}</span>
                  <span className="truncate">{l.display}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-auto font-mono text-xs text-muted-foreground">Membro desde out. de 2026</p>
        </div>
      </section>
      <Tabs value={tab} onChange={setTab} />
      <Body tab={tab} />
    </div>
  );
}

/** D: three columns: about on the left, work in the middle, career always visible on the right. */
function ThreeCols() {
  const [tab, setTab] = useState<Tab>("Documentos");
  const tabs = TABS.filter((t) => t !== "Experiência");
  return (
    <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_17rem]">
      <ProfileAbout profile={PROFILE} joined={JOINED} />
      <div className="min-w-0">
        <div role="tablist" className="mb-8 flex gap-6 border-b border-border">
          {tabs.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("-mb-px border-b-2 pb-2 font-mono text-xs uppercase tracking-widest", tab === t ? "border-foreground" : "border-transparent text-muted-foreground")}>
              {t}
            </button>
          ))}
        </div>
        <Body tab={tab} minus={2} />
      </div>
      <aside className="hidden xl:block">
        <h2 className="border-t-2 border-foreground pt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Experiência</h2>
        <ol className="relative mt-4 ml-1.5 border-l border-foreground">
          {PROFILE.experiences.map((j) => (
            <li key={j.title} className="relative pb-6 pl-5 last:pb-0">
              <span aria-hidden className={cn("absolute top-1 -left-[5px] size-2.5 border border-foreground", j.end ? "bg-background" : "bg-foreground")} />
              <p className="font-mono text-xs text-muted-foreground tabular-nums">{period(j.start, j.end)}</p>
              <p className="mt-0.5 text-sm font-semibold">{j.title}</p>
              <p className="text-sm text-muted-foreground">{j.company}</p>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

const VARIANTS = [
  ["A · Atual", Current],
  ["B · Ficha do usuário", Sheet],
  ["C · Bio em destaque", Lede],
  ["D · Três colunas", ThreeCols],
  ...MORE_VARIANTS,
  ...COMBO_VARIANTS,
] as const;

/** Lab: ways to lay out the public profile under the cover and badge, which stay as they are. */
export default function ProfileLab() {
  const [v, setV] = useState(0);
  const Variant = VARIANTS[v][1];
  return (
    <>
      <div className="sticky top-0 z-40 flex flex-wrap gap-0 border-b border-foreground bg-background px-4 py-3 md:px-10">
        <div role="radiogroup" aria-label="Variante" className="inline-flex max-w-full overflow-x-auto [scrollbar-width:none] border border-foreground">
          {VARIANTS.map(([label], i) => (
            <button key={label} type="button" role="radio" aria-checked={v === i} onClick={() => setV(i)} className={cn("h-9 shrink-0 whitespace-nowrap px-3 font-mono text-xs uppercase tracking-wider", v === i ? "bg-foreground text-background" : "hover:bg-muted")}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <main className="w-full px-4 py-4 md:px-10 md:py-6">
        <ProfileHeader profile={PROFILE} joined={JOINED} showWork={false} />
        <div className="mt-8">
          <Variant />
        </div>
      </main>
    </>
  );
}
