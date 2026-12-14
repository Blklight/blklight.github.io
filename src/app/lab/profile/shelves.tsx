"use client";

import { BookSpine } from "@/components/binding/book-cover";
import { Shelf, type ShelfItem } from "@/components/binding/shelf";
import { spineWidth } from "@/components/binding/spine";
import { CornerFrame } from "@/components/ui/corner-frame";
import { cn } from "@/lib/utils";
import type { CoverStyle } from "@/types/api.types";
import { PROFILE } from "./fixtures";

const NAME = PROFILE.displayName ?? PROFILE.username;

const BOOKS: { slug: string; title: string; chapters: number; blurb: string; style: CoverStyle }[] = [
  {
    slug: "prensa-aberta",
    title: "A prensa aberta",
    chapters: 9,
    blurb: "Como um texto sai do rascunho e chega a quem lê.",
    style: { mode: "model", model: "band", background: "#1f1b3a", accent: "#e8c547", ornament: "diamond" },
  },
  {
    slug: "papel-e-tinta",
    title: "Papel e tinta",
    chapters: 5,
    blurb: "Pequeno manual de tipografia para quem escreve na tela.",
    style: { mode: "model", model: "typographic", background: "#f1ebdd", accent: "#c8102e", ornament: "fleuron", uppercase: true },
  },
];

const TRAILS = [
  { slug: "desenho-do-zero", code: "TRL-001", title: "Desenho do zero", docs: 7, colors: ["#e8c547", "#ff6ad5", "#5ce1b5"] },
  { slug: "front-end-sem-medo", code: "TRL-002", title: "Front-end sem medo", docs: 12, colors: ["#3b82f6", "#f97316"] },
];

export const SHELF_COUNTS = { books: BOOKS.length, trails: TRAILS.length };

const details = (meta: string, title: string, text: string) => (
  <div className="flex flex-col gap-3">
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{meta}</p>
    <p className="font-serif text-xl font-semibold tracking-tight">{title}</p>
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

const BOOK_ITEMS: ShelfItem[] = BOOKS.map((b) => {
  const cover = { title: b.title, author: NAME, imageUrl: null, style: b.style, blurb: b.blurb };
  return {
    id: b.slug,
    spineWidth: 64,
    spineNode: <BookSpine cover={cover} style={b.style} />,
    spine: { kind: "book", label: "Livro", title: b.title, meta: NAME },
    cover,
    count: b.chapters,
    label: `${b.title} · ${b.chapters} capítulos`,
    details: details(`${b.chapters} capítulos`, b.title, b.blurb),
  };
});

const TRAIL_ITEMS: ShelfItem[] = TRAILS.map((t) => ({
  id: t.slug,
  spineWidth: spineWidth("trail", t.docs),
  spine: { kind: "trail", label: "Trilha", title: t.title, meta: `${NAME} · ${t.code}`, colors: t.colors },
  cover: { code: t.code, title: t.title, statusLabel: "Publicada", subtitle: `${t.docs} documentos` },
  count: t.docs,
  label: `${t.code} · ${t.title} · ${t.docs} documentos`,
  details: details(`${t.code} · ${t.docs} documentos`, t.title, "Uma sequência de leitura montada pelo autor."),
}));

export function LabShelf({ kind }: { kind: "books" | "trails" }) {
  return (
    <div className="pb-40">
      <Shelf
        items={kind === "books" ? BOOK_ITEMS : TRAIL_ITEMS}
        height={360}
        openLabel={kind === "books" ? "Ler livro" : "Abrir trilha"}
        closeLabel="Voltar"
        label={kind === "books" ? "Livros" : "Trilhas"}
        onOpen={() => {}}
      />
    </div>
  );
}

const year = (v: string) => v.slice(0, 4);
const months = (start: string, end: string | null) => {
  const [sy, sm] = start.split("-").map(Number);
  const now = end ? end.split("-").map(Number) : [2026, 12];
  return (now[0] - sy) * 12 + (now[1] - sm) + 1;
};
const span = (m: number) => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  return [y && `${y} ${y > 1 ? "anos" : "ano"}`, r && `${r} ${r > 1 ? "meses" : "mês"}`].filter(Boolean).join(" e ");
};

/** Experience as a career line: big years on the rail, each job a framed card. */
export function LabExperience() {
  const jobs = [...PROFILE.experiences].sort((a, b) => b.start.localeCompare(a.start));
  const total = jobs.reduce((sum, j) => sum + months(j.start, j.end), 0);
  return (
    <div className="flex flex-col gap-8">
      <dl className="grid max-w-xl grid-cols-3 border-2 border-foreground bg-background">
        {[
          ["Trabalhos", String(jobs.length)],
          ["Anos de estrada", String(Math.floor(total / 12))],
          ["Desde", year(jobs[jobs.length - 1].start)],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1 border-foreground p-3 not-last:border-r">
            <dt className="font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">{k}</dt>
            <dd className="font-pixel text-3xl leading-none">{v}</dd>
          </div>
        ))}
      </dl>
      <ol className="relative flex max-w-4xl flex-col gap-6">
        <span aria-hidden className="absolute top-2 bottom-2 left-[7.5rem] hidden w-0.5 -translate-x-1/2 bg-foreground sm:block" />
        {jobs.map((job) => {
          const current = !job.end;
          return (
            <li key={`${job.company}-${job.start}`} className="grid gap-3 sm:grid-cols-[6rem_1.5rem_minmax(0,1fr)] sm:gap-3">
              <div className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0 sm:pt-3 sm:text-right">
                <span className="font-pixel text-3xl leading-none">{year(job.start)}</span>
                <span className="font-mono text-xs text-muted-foreground">até {job.end ? year(job.end) : "hoje"}</span>
              </div>
              <span
                aria-hidden
                className={cn(
                  "relative z-1 mt-4 hidden size-4 justify-self-center border-2 border-foreground sm:block",
                  current ? "bg-foreground" : "bg-background",
                )}
              />
              <CornerFrame
                cornerSize="sm"
                color={current ? "var(--foreground)" : undefined}
                cornerOpacity={current ? 1 : undefined}
                className={cn("p-5", current ? "bg-background" : "bg-background/70")}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold tracking-tight">{job.title}</h3>
                    <p className="mt-0.5 text-sm">
                      {job.company}
                      {job.location && <span className="text-muted-foreground"> · {job.location}</span>}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 px-2 py-1 font-mono text-[0.6875rem] uppercase tracking-wider",
                      current ? "bg-foreground text-background" : "border border-border text-muted-foreground",
                    )}
                  >
                    {current ? "Atual" : span(months(job.start, job.end))}
                  </span>
                </div>
                {job.description && (
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">{job.description}</p>
                )}
              </CornerFrame>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
