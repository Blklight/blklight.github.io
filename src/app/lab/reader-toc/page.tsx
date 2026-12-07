"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { HookSidebar } from "@/components/ui/hook-sidebar";
import ProximitySidebar from "@/components/ui/proximity-sidebar";
import { RailToc } from "@/components/ui/rail-toc";
import { cn } from "@/lib/utils";

// Lab only: the three Rare UI outlines side by side on the same text. The reader uses the rail.

const VARIANTS = [
  { id: "rail", label: "Rail TOC (no leitor)" },
  { id: "proximity", label: "Proximity" },
  { id: "hook", label: "Hook" },
] as const;

type Variant = (typeof VARIANTS)[number]["id"];

const SECTIONS = [
  { id: "toc-rascunho", title: "O rascunho", depth: 0 },
  { id: "toc-salvar", title: "Salvar sem pensar", depth: 1 },
  { id: "toc-revisao", title: "A revisão", depth: 0 },
  { id: "toc-cortes", title: "Cortes", depth: 1 },
  { id: "toc-publicacao", title: "A publicação", depth: 0 },
  { id: "toc-depois", title: "Depois de publicar", depth: 0 },
];

const tab =
  "inline-flex h-9 items-center border border-border px-3 font-mono text-xs uppercase tracking-wider hover:border-foreground focus-visible:outline-solid cursor-pointer";

function HookOutline() {
  const [index, setIndex] = useState(0);
  return (
    <HookSidebar
      label="Sumário"
      items={SECTIONS.map((s) => s.title)}
      value={index}
      onChange={(i) => {
        setIndex(i);
        document
          .getElementById(SECTIONS[i].id)
          ?.scrollIntoView({ behavior: "smooth" });
      }}
    />
  );
}

export default function ReaderTocLab() {
  const [variant, setVariant] = useState<Variant>("rail");

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background py-8">
        <div
          role="tablist"
          aria-label="Sumário"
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
                tab,
                variant === v.id &&
                  "border-foreground bg-foreground text-background",
              )}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] lg:gap-x-8">
          <div className="hidden lg:block">
            <div className="sticky top-20 flex justify-end">
              {variant === "rail" && (
                <RailToc
                  title="Sumário"
                  className="max-w-64"
                  items={SECTIONS.map((s) => ({
                    id: s.id,
                    label: s.title,
                    depth: s.depth,
                  }))}
                />
              )}
              {variant === "proximity" && (
                <ProximitySidebar
                  sections={SECTIONS.map((s) => ({
                    id: s.id,
                    label: s.title,
                    level: s.depth ? 3 : 2,
                  }))}
                />
              )}
              {variant === "hook" && <HookOutline />}
            </div>
          </div>

          <article className="min-w-0 border border-border bg-card p-8 md:p-10">
            <h1 className="mb-6 text-3xl font-bold tracking-tight md:text-4xl">
              Escrever é voltar ao começo
            </h1>
            {SECTIONS.map((s) => (
              <section key={s.id}>
                {s.depth ? (
                  <h3 id={s.id} className="mt-6 mb-3 text-xl font-semibold">
                    {s.title}
                  </h3>
                ) : (
                  <h2 id={s.id} className="mt-8 mb-3 text-2xl font-semibold">
                    {s.title}
                  </h2>
                )}
                {[1, 2, 3, 4].map((n) => (
                  <p key={n} className="mb-4 leading-relaxed">
                    Todo texto começa torto. A primeira versão serve para
                    descobrir o que se quer dizer; as seguintes, para dizer
                    melhor. Revisar não é corrigir erros, é decidir de novo
                    cada frase, com a calma de quem já sabe aonde quer chegar.
                  </p>
                ))}
              </section>
            ))}
          </article>

          <div />
        </div>
      </div>
    </>
  );
}
