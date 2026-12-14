"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/badge";
import { BadgeStage } from "@/components/onboarding/badge-stage";
import { Button } from "@/components/ui/button";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { cn } from "@/lib/utils";
import { SAMPLE, SECTIONS, type SectionId, SectionBody } from "./parts";

/** Chosen layout: tabs on top, the tab's blocks on the left, the live badge on the right. */
export function ProfileEditor() {
  const [tab, setTab] = useState<SectionId>("images");
  const [bio, setBio] = useState(SAMPLE.bio);
  const [name, setName] = useState(SAMPLE.name);
  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-muted-foreground">blklight.dev/{SAMPLE.username}</p>
          <h1 className="mt-1 font-mono text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">
            Editar perfil
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <p aria-live="polite" className="font-mono text-xs text-muted-foreground">Alterações não salvas</p>
          <Button variant="ghost" className="rounded-xs">
            Ver perfil <ArrowUpRight />
          </Button>
          <ChamferButton
            size="md"
            corner="br"
            className="group bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85"
          >
            Salvar
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </ChamferButton>
        </div>
      </header>

      <div role="tablist" aria-label="Partes do perfil" className="mb-10 flex border-2 border-foreground">
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={tab === s.id}
            onClick={() => setTab(s.id)}
            className={cn(
              "flex h-11 flex-1 items-center justify-center gap-2 border-r border-foreground font-mono text-xs uppercase tracking-widest last:border-r-0 sm:flex-none sm:px-6 sm:last:border-r",
              tab === s.id ? "bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            <span className={cn("tabular-nums", tab === s.id ? "text-background/60" : "text-muted-foreground")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <SectionBody id={tab} bio={bio} onBio={setBio} name={name} onName={setName} />
        <div className="lg:sticky lg:top-20 lg:self-start">
          <BadgeStage>
            <Badge
              data={{
                name: name || SAMPLE.username,
                handle: SAMPLE.username,
                avatarUrl: SAMPLE.avatar,
                memberSince: "2026-10-01T00:00:00.000Z",
                memberId: "—",
              }}
            />
          </BadgeStage>
          <p className="mt-2 flex items-center justify-between font-mono text-xs text-muted-foreground">
            Seu crachá, como os outros veem.
            <span className="-rotate-3 border border-foreground px-1.5 py-0.5 text-[0.7rem] uppercase tracking-wider text-foreground">Modelos em breve</span>
          </p>
        </div>
      </div>
    </div>
  );
}
