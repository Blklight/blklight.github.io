"use client";

import { useState } from "react";
import { BADGE_MODELS, type BadgeModel } from "@/components/badge";
import {
  getAccessibleBorderColor,
  getMutedTextColor,
} from "@/components/document/color-utils";
import type { PaperColors } from "@/components/document/types";
import { Navbar } from "@/components/navbar";
import {
  AuthorAccordion,
  AuthorCardView,
} from "@/components/reader/author-more";
import { PAPER_THEMES } from "@/features/documents/design/paper";
import { cn } from "@/lib/utils";

// Lab only: the open items of the reader's author block, to pick with the owner.

const NUMBERS = [
  { id: "—", label: "Sem número (hoje)" },
  { id: "0042", label: "Sequencial" },
  { id: "8EDF27", label: "Do id (como no onboarding)" },
];

const SURFACES: { id: string; label: string; paper: PaperColors | null }[] = [
  { id: "default", label: "Padrão (hoje)", paper: null },
  ...PAPER_THEMES.map((theme) => ({
    id: theme.id,
    label: `Papel ${theme.name}`,
    paper: {
      bg: theme.bg,
      text: theme.text,
      muted: getMutedTextColor(theme.text),
      border: getAccessibleBorderColor(theme.bg),
    },
  })),
];

const chip =
  "inline-flex h-8 items-center border border-border px-2.5 font-mono text-[0.68rem] uppercase tracking-wider hover:border-foreground focus-visible:outline-solid cursor-pointer";

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1.5">
      <legend className="mb-2 w-full font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {legend}
      </legend>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            chip,
            value === option.id &&
              "border-foreground bg-foreground text-background",
          )}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

export default function AuthorCardLab() {
  const [model, setModel] = useState<BadgeModel>("classic");
  const [number, setNumber] = useState("—");
  const [surface, setSurface] = useState("default");
  const paper = SURFACES.find((s) => s.id === surface)?.paper ?? null;

  return (
    <>
      <Navbar />
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">
          Bloco do autor · em aberto
        </h1>

        <Choice
          legend="1. Modelo do crachá (o perfil ainda não guarda o do autor)"
          options={(Object.keys(BADGE_MODELS) as BadgeModel[]).map((id) => ({
            id,
            label: id,
          }))}
          value={model}
          onChange={setModel}
        />
        <Choice
          legend="2. Número de membro"
          options={NUMBERS}
          value={number}
          onChange={setNumber}
        />
        <Choice
          legend="3. Fundo do card (o papel do documento ou o padrão)"
          options={SURFACES}
          value={surface}
          onChange={setSurface}
        />

        <AuthorAccordion name="Ultimate Mercer">
          <AuthorCardView
            model={model}
            paper={paper}
            author={{
              name: "Ultimate Mercer",
              username: "ultimate",
              avatarUrl: null,
              bio: "Escreve sobre edição, revisão e ferramentas para quem publica.",
              memberSince: "2026-10-23T00:00:00.000Z",
              memberId: number,
              documentsCount: 12,
              socials: [
                { label: "GitHub", href: "https://github.com" },
                { label: "Site", href: "https://blklight.dev" },
              ],
              recent: [
                { title: "Escrever é voltar ao começo", href: "#texto-1" },
                { title: "Do rascunho à leitura pública", href: "#texto-2" },
                { title: "Notas sobre revisar sem medo", href: "#texto-3" },
              ],
            }}
            actions={
              <>
                <span className="inline-flex h-9 items-center border border-foreground bg-foreground px-3 font-mono text-xs uppercase tracking-wider text-background">
                  Seguir
                </span>
                <span className="inline-flex h-9 items-center border border-border px-3 font-mono text-xs uppercase tracking-wider">
                  Ver perfil
                </span>
              </>
            }
          />
        </AuthorAccordion>
      </main>
    </>
  );
}
