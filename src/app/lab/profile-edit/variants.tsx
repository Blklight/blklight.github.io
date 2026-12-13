"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Heading, Preview, SECTIONS, SAMPLE, type SectionId, SectionBody } from "./parts";

function PageHead() {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-foreground pb-4">
      <div>
        <p className="font-mono text-xs text-muted-foreground">blklight.dev/@{SAMPLE.username}</p>
        <h1 className="font-mono text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">Editar perfil</h1>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" className="rounded-xs">Ver perfil <ArrowUpRight /></Button>
        <Button className="rounded-xs">Salvar</Button>
      </div>
    </header>
  );
}

/** A: tabs on top, form left, live preview right. */
export function TabsVariant() {
  const [tab, setTab] = useState<SectionId>("images");
  const [bio, setBio] = useState(SAMPLE.bio);
  return (
    <div>
      <PageHead />
      <div role="tablist" className="mb-8 flex gap-6 border-b border-border">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={tab === s.id}
            onClick={() => setTab(s.id)}
            className={cn(
              "-mb-px border-b-2 pb-2 font-mono text-xs uppercase tracking-widest",
              tab === s.id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <SectionBody id={tab} bio={bio} onBio={setBio} />
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Preview bio={bio} />
        </aside>
      </div>
    </div>
  );
}

/** B: side menu like the account, one section at a time. */
export function SideVariant() {
  const [tab, setTab] = useState<SectionId>("images");
  const [bio, setBio] = useState(SAMPLE.bio);
  const current = SECTIONS.find((s) => s.id === tab);
  return (
    <div>
      <PageHead />
      <div className="grid gap-10 md:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_20rem]">
        <nav aria-label="Seções" className="md:sticky md:top-20 md:self-start">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={tab === s.id ? "page" : undefined}
                  onClick={() => setTab(s.id)}
                  className={cn(
                    "w-full rounded-xs px-3 py-1.5 text-left text-sm",
                    tab === s.id ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <section>
          <Heading title={current?.label ?? ""} />
          <SectionBody id={tab} bio={bio} onBio={setBio} />
        </section>
        <aside className="hidden xl:sticky xl:top-20 xl:block xl:self-start">
          <Preview bio={bio} />
        </aside>
      </div>
    </div>
  );
}

/** C: everything on one page, index left, preview right. */
export function SingleVariant() {
  const [bio, setBio] = useState(SAMPLE.bio);
  return (
    <div>
      <PageHead />
      <div className="grid gap-10 lg:grid-cols-[11rem_minmax(0,1fr)] xl:grid-cols-[11rem_minmax(0,1fr)_20rem]">
        <nav aria-label="Índice" className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <ul className="flex flex-col gap-1 border-l border-border">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#v-${s.id}`} className="-ml-px block border-l border-transparent py-1 pl-3 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:border-foreground hover:text-foreground">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-14">
          {SECTIONS.map((s) => (
            <section key={s.id} id={`v-${s.id}`} className="scroll-mt-20 border-t-2 border-foreground pt-4">
              <Heading title={s.label} />
              <SectionBody id={s.id} bio={bio} onBio={setBio} />
            </section>
          ))}
        </div>
        <aside className="hidden xl:sticky xl:top-20 xl:block xl:self-start">
          <Preview bio={bio} />
        </aside>
      </div>
    </div>
  );
}
