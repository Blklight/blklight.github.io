"use client";

import { Bookmark, Heart, Highlighter, Share2, UserPlus } from "lucide-react";
import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { toolbarButton } from "@/components/notes/marker-toggle";
import {
  AuthorAccordion,
  AuthorCardView,
} from "@/components/reader/author-more";
import { cn } from "@/lib/utils";

// Lab only: static mock to compare where the reader actions sit. No API calls.

const VARIANTS = [
  { id: "top", label: "A · barra no topo" },
  { id: "aside", label: "B · coluna esquerda" },
  { id: "end", label: "C · fim do texto" },
  { id: "right", label: "D · coluna direita (sem notas)" },
  { id: "split", label: "E · topo solto + fim do texto" },
] as const;

type Variant = (typeof VARIANTS)[number]["id"];

const SECTIONS = [
  { id: "lab-rascunho", title: "O rascunho" },
  { id: "lab-revisao", title: "A revisão" },
  { id: "lab-publicacao", title: "A publicação" },
];

const ACTIONS = [
  { icon: Heart, label: "Curtir", count: 12 },
  { icon: Bookmark, label: "Salvar" },
  { icon: Share2, label: "Compartilhar" },
];

const button =
  "inline-flex h-9 items-center gap-2 border border-border px-3 font-mono text-xs uppercase tracking-wider transition-colors hover:border-foreground focus-visible:outline-solid cursor-pointer";

function Actions({
  vertical = false,
  reader = false,
}: {
  vertical?: boolean;
  /** The live reader's button look (same as the marker). */
  reader?: boolean;
}) {
  return (
    <div className={cn("flex gap-1.5", vertical ? "flex-col" : "flex-wrap")}>
      {ACTIONS.map(({ icon: Icon, label, count }) => (
        <button
          key={label}
          type="button"
          className={cn(
            reader ? toolbarButton : button,
            vertical && "justify-start",
          )}
        >
          <Icon aria-hidden className={reader ? "size-3.5" : "size-4"} />
          {label}
          {count !== undefined && <span className="opacity-70">{count}</span>}
        </button>
      ))}
    </div>
  );
}

function Follow() {
  return (
    <button type="button" className={cn(button, "bg-foreground text-background")}>
      <UserPlus aria-hidden className="size-4" />
      Seguir
    </button>
  );
}

function Marker() {
  return (
    <button type="button" className={button}>
      <Highlighter aria-hidden className="size-4" />
      Marcador
    </button>
  );
}

function Toc() {
  return (
    <nav aria-label="Sumário" className="flex flex-col gap-2">
      <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
        Sumário
      </span>
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          className="border-l-2 border-transparent pl-2 text-sm text-muted-foreground hover:text-foreground"
        >
          {s.title}
        </a>
      ))}
    </nav>
  );
}

function AuthorBlock() {
  return (
    <section
      aria-label="Sobre o autor"
      className="mt-8 flex flex-col gap-4 border-t-2 border-foreground pt-6 sm:flex-row sm:items-center"
    >
      <div
        aria-hidden
        className="flex size-14 shrink-0 items-center justify-center rounded-full border border-border text-lg"
      >
        U
      </div>
      <div className="flex-1">
        <p className="font-medium">Ultimate Mercer</p>
        <p className="font-mono text-xs text-muted-foreground">@ultimate</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Escreve sobre edição, revisão e ferramentas para quem publica.
        </p>
      </div>
      <Follow />
    </section>
  );
}

function Paper() {
  return (
    <article className="border border-border bg-card p-8 md:p-10">
      <h1 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">
        Escrever é voltar ao começo
      </h1>
      <p className="mb-6 text-xl text-muted-foreground">
        Um texto de exemplo para comparar onde ficam as ações.
      </p>
      {SECTIONS.map((s) => (
        <section key={s.id}>
          <h2 id={s.id} className="mt-8 mb-3 text-2xl font-semibold">
            {s.title}
          </h2>
          {[1, 2, 3].map((n) => (
            <p key={n} className="mb-4 leading-relaxed">
              Todo texto começa torto. A primeira versão serve para descobrir o
              que se quer dizer; as seguintes, para dizer melhor. Revisar não é
              corrigir erros, é decidir de novo cada frase, com a calma de quem
              já sabe aonde quer chegar.
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}

export default function ReaderActionsLab() {
  const [variant, setVariant] = useState<Variant>("top");

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background py-8">
        <div
          role="tablist"
          aria-label="Posição das ações"
          className="mb-8 flex flex-wrap justify-center gap-1.5 px-4"
        >
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={variant === v.id}
              onClick={() => setVariant(v.id)}
              className={cn(
                button,
                variant === v.id && "border-foreground bg-foreground text-background",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] lg:gap-8">
          <div className="hidden lg:block">
            <div className="sticky top-24 ml-auto flex max-w-64 flex-col gap-8 pr-2">
              <Toc />
              {variant === "aside" && (
                <div className="flex flex-col gap-1.5">
                  <Actions vertical />
                  <Follow />
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 px-4 md:px-6 lg:px-0">
            {variant === "top" ? (
              <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-2 bg-background/90 pb-3 backdrop-blur-sm">
                <div className="flex flex-wrap gap-1.5">
                  <Actions />
                  <Follow />
                </div>
                <Marker />
              </div>
            ) : variant === "split" ? (
              <>
                {/* h-0: only the marker follows the scroll; the actions row stays put above the paper. */}
                <div className="sticky top-14 z-20 flex h-0 items-start justify-end">
                  <button type="button" className={toolbarButton}>
                    <Highlighter aria-hidden className="size-3.5" />
                    Marcador
                  </button>
                </div>
                <div className="pb-3">
                  <Actions reader />
                </div>
              </>
            ) : variant === "right" ? (
              <div className="sticky top-14 z-20 flex flex-wrap items-start justify-between gap-1.5 pb-3 lg:justify-end">
                <div className="lg:hidden">
                  <Actions reader />
                </div>
                <button type="button" className={toolbarButton}>
                  <Highlighter aria-hidden className="size-3.5" />
                  Marcador
                </button>
              </div>
            ) : (
              <div className="sticky top-14 z-20 flex justify-end pb-3">
                <Marker />
              </div>
            )}

            <Paper />

            {variant === "aside" && (
              <div className="mt-6 flex flex-wrap gap-1.5 lg:hidden">
                <Actions />
                <Follow />
              </div>
            )}

            {variant === "split" && (
              <>
                <div className="mt-8 flex flex-col items-start gap-3">
                  <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Gostou do texto?
                  </p>
                  <Actions reader />
                </div>
                <AuthorAccordion name="Ultimate Mercer">
                  <AuthorCardView
                    author={{
                      name: "Ultimate Mercer",
                      username: "ultimate",
                      avatarUrl: null,
                      bio: "Escreve sobre edição, revisão e ferramentas para quem publica.",
                      memberSince: "2026-10-23T00:00:00.000Z",
                      memberId: "—",
                      documentsCount: 12,
                    }}
                    actions={<Follow />}
                  />
                </AuthorAccordion>
              </>
            )}

            {variant === "end" && (
              <>
                <AuthorBlock />
                <div className="mt-4">
                  <Actions />
                </div>
              </>
            )}
          </div>

          {/* pt-12 = the top bar, so the column starts at the paper's top edge, as in the reader. */}
          <div className="hidden lg:block lg:pt-12">
            {variant === "right" && (
              <div className="sticky top-24 flex w-fit flex-col gap-1.5">
                <Actions vertical reader />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
