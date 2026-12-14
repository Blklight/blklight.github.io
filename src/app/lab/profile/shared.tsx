"use client";

import { useMemo } from "react";
import { BentoGrid, useColumns } from "@/components/bento/bento-grid";
import { FEED_CARDS } from "@/components/feed/cards/feed-card-registry";
import { ProfileExperience } from "@/components/profile/profile-experience";
import { toBentoItems } from "@/features/documents/to-bento-item";
import { cn } from "@/lib/utils";
import { DOCS, PROFILE } from "./fixtures";

export const JOINED = new Date(PROFILE.createdAt);
export const TABS = ["Documentos", "Livros", "Trilhas", "Experiência"] as const;
export type Tab = (typeof TABS)[number];

export function Tabs({ value, onChange, boxed = false }: { value: Tab; onChange: (t: Tab) => void; boxed?: boolean }) {
  return (
    <div role="tablist" className={cn("mb-8 flex overflow-x-auto", boxed ? "border-2 border-foreground" : "gap-6 border-b border-border")}>
      {TABS.map((tab, i) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={value === tab}
          onClick={() => onChange(tab)}
          className={cn(
            "shrink-0 font-mono text-xs uppercase tracking-widest",
            boxed
              ? cn("flex h-11 items-center gap-2 border-r border-foreground px-5", value === tab ? "bg-foreground text-background" : "hover:bg-muted")
              : cn("-mb-px border-b-2 pb-2", value === tab ? "border-foreground" : "border-transparent text-muted-foreground hover:text-foreground"),
          )}
        >
          {boxed && <span className={cn("tabular-nums", value === tab ? "text-background/70" : "text-muted-foreground")}>{String(i + 1).padStart(2, "0")}</span>}
          {tab}
          {tab === "Documentos" && <span className="font-mono text-[0.6875rem] tabular-nums opacity-60">{DOCS.length}</span>}
        </button>
      ))}
    </div>
  );
}

function Filters() {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {["Todos", "Artigo", "Tutorial", "Projeto"].map((label, i) => (
        <span key={label} className={cn("flex h-8 items-center border px-3 font-mono text-xs uppercase tracking-wider", i === 0 ? "border-foreground bg-foreground text-background" : "border-border")}>
          {label}
        </span>
      ))}
    </div>
  );
}

export function Docs({ minus = 0 }: { minus?: number }) {
  const items = useMemo(() => toBentoItems(DOCS), []);
  const vc = useColumns();
  const columns = vc ? Math.max(1, vc - (vc >= 3 ? minus : 0)) : undefined;
  return (
    <>
      <Filters />
      <BentoGrid items={items} cards={FEED_CARDS} columns={columns} />
    </>
  );
}

export function Body({ tab, minus }: { tab: Tab; minus?: number }) {
  if (tab === "Experiência") return <ProfileExperience experiences={PROFILE.experiences} isSelf={false} />;
  if (tab !== "Documentos") return <p className="text-sm text-muted-foreground">Nada publicado em {tab.toLowerCase()} ainda.</p>;
  return <Docs minus={minus} />;
}

export const period = (start: string, end: string | null) => `${start.slice(0, 4)} – ${end ? end.slice(0, 4) : "atual"}`;


export const COUNTS: Record<Tab, number> = {
  Documentos: DOCS.length,
  Livros: 0,
  Trilhas: 0,
  Experiência: PROFILE.experiences.length,
};
