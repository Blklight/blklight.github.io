"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import type { TrailFull } from "@/features/dossier/api";
import { TrailDesk } from "@/features/dossier/desk/trail-desk";
import { ARTICLES } from "@/features/dossier/mock";
import { ActionStatus, useActionStatus } from "@/features/invoices/components/ui";
import { cn } from "@/lib/utils";
import { useLocalDesk } from "./use-local-desk";

const AUTHOR = { username: "blklight", displayName: "Equipe Blklight", avatarUrl: null };
const CATEGORIES = [
  { id: "c-front", name: "Front-end" },
  { id: "c-back", name: "Back-end" },
  { id: "c-design", name: "Design" },
];
const DOCUMENTS = [
  ...ARTICLES.map((a) => ({ id: a.id, title: a.title, typeName: "article", status: "published" })),
  { id: "d-cache", title: "Cache no cliente, sem mistério", typeName: "article", status: "draft" },
  { id: "d-testes", title: "Testes que valem a pena", typeName: "tutorial", status: "draft" },
];
const SECTIONS = [
  { id: "s1", title: "Fundamentos", color: "oklch(0.72 0.15 250)", position: 1 },
  { id: "s2", title: "Estado e efeitos", color: "oklch(0.75 0.16 60)", position: 2 },
  { id: "s3", title: "Padrões", color: "oklch(0.7 0.14 150)", position: 3 },
  { id: "s4", title: "Dados", color: "oklch(0.68 0.17 330)", position: 4 },
];

type Sample = Partial<Omit<TrailFull["items"][number], "document">> & { draft?: boolean; title?: string };

const items = (tabs: (string | null)[], extra: Record<number, Sample> = {}): TrailFull["items"] =>
  tabs.map((sectionId, i) => {
    const { draft, title, ...rest } = extra[i] ?? {};
    const doc = ARTICLES[i];
    return {
      id: `i-${i}`,
      position: i + 1,
      introText: null,
      sectionId,
      document: {
        id: doc.id,
        title: title ?? doc.title,
        abstract: null,
        slug: doc.slug,
        typeName: "article",
        publishedAt: null,
        author: AUTHOR,
        headings: [],
        status: draft ? "draft" : "published",
      },
      ...rest,
    };
  });

const base = { slug: "react", status: "draft", author: AUTHOR, description: null, category: null };

const SAMPLES: { label: string; trail: TrailFull }[] = [
  { label: "Vazia", trail: { ...base, id: "t-empty", title: "Acessibilidade na prática", code: "TRL-005", sections: [], items: [] } },
  {
    label: "Em andamento",
    trail: {
      ...base,
      id: "t-wip",
      title: "React do zero",
      code: "TRL-004",
      description: "Do primeiro componente aos dados do servidor, com exercícios no caminho.",
      sections: SECTIONS.slice(0, 3),
      items: items(["s1", "s1", "s1", "s2", "s2", null], {
        0: { stamp: "reviewed", introText: "Comece por aqui se nunca instalou o Node." },
        1: { stamp: "required" },
        3: { stamp: "deliver" },
        4: { draft: true },
        5: { draft: true, title: "Por que a lista pede uma key, e o que acontece quando ela muda no meio do caminho" },
      }),
    },
  },
  {
    label: "Publicada, 12 folhas",
    trail: {
      ...base,
      id: "t-full",
      title: "React",
      code: "TRL-001",
      status: "published",
      category: { id: "c-front", name: "Front-end", slug: "front-end" },
      description: "A trilha completa.",
      sections: SECTIONS,
      items: items(["s1", "s1", "s1", "s1", "s2", "s2", "s2", "s3", "s3", "s3", "s4", "s4"], {
        5: { stamp: "required", introText: "O capítulo mais importante." },
        11: { stamp: "optional" },
      }),
    },
  },
];

/** The trail desk on sample trails; edits live in memory. */
export function TrailDeskLab() {
  const [sample, setSample] = useState(1);
  return (
    <>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <nav aria-label="Exemplos" className="flex flex-wrap gap-4 px-4 pt-4 font-mono text-xs uppercase tracking-widest md:px-8">
            {SAMPLES.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={i === sample}
                onClick={() => setSample(i)}
                className={cn("underline-offset-4 hover:underline", i === sample && "font-bold underline")}
              >
                {s.label}
              </button>
            ))}
          </nav>
          <Desk key={sample} initial={SAMPLES[sample].trail} />
        </div>
      </section>
    </>
  );
}

function Desk({ initial }: { initial: TrailFull }) {
  const [status, announce] = useActionStatus();
  const { trail, actions } = useLocalDesk(initial, CATEGORIES, AUTHOR, announce);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  return (
    <TrailDesk
      trail={trail}
      actions={actions}
      categories={CATEGORIES}
      documents={DOCUMENTS.filter((d) => d.title.toLowerCase().includes(q))}
      query={query}
      onQuery={setQuery}
      saveState="saved"
      status={<ActionStatus status={status} />}
    />
  );
}
