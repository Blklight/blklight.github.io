"use client";

import { type ReactNode, useState } from "react";
import { FONT_OPTIONS } from "@/components/document/constants";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";

const VIEWS = [
  { id: "now", label: "Atual" },
  { id: "next", label: "Proposta" },
  { id: "both", label: "Lado a lado" },
] as const;

const EMPTY = [
  { id: "line", label: "Linha inteira (hoje)" },
  { id: "half", label: "Meia linha" },
  { id: "none", label: "Esconder" },
] as const;

/** Faces on trial, not in the editor yet. */
const LAB_FONTS = [
  { id: "lab-lexend", label: "Lexend (teste)", className: "lab-lexend" },
  { id: "lab-crimson", label: "Crimson Pro (teste)", className: "lab-crimson" },
];

type View = (typeof VIEWS)[number]["id"];
type Empty = (typeof EMPTY)[number]["id"];

const option =
  "inline-flex h-9 items-center border border-border bg-background px-3 font-mono text-xs uppercase tracking-wider hover:border-foreground focus-visible:outline-solid cursor-pointer";

function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: readonly { id: T; label: string; className?: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1.5">
      <legend className="mb-2 w-full font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {legend}
      </legend>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            option,
            o.className,
            value === o.id && "border-foreground bg-foreground text-background",
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}

function Paper({
  label,
  next,
  font,
  empty,
  html,
  meta,
  topics,
}: {
  label: string;
  next: boolean;
  font: string;
  empty: Empty;
  html: string;
  meta: ReactNode;
  topics: ReactNode;
}) {
  return (
    <section aria-label={label} className="w-full max-w-[48rem] shrink-0">
      <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <PaperSurface
        as="article"
        paperColors={null}
        paperTexture={{ type: "none", opacity: 0 }}
        textureStyle={{}}
        className="bg-background shadow-xl"
        contentClassName="md:p-10 p-8"
      >
        {meta}
        <h1
          className={cn(
            "mb-3 w-full text-3xl font-bold tracking-tight md:text-4xl",
            font,
          )}
        >
          Escrever é voltar ao começo
        </h1>
        <p className={cn("mb-6 text-xl text-muted-foreground", font)}>
          Uma amostra com cada bloco que o editor cria.
        </p>
        <div className="mb-6 h-px bg-foreground/20" />
        <div
          lang="pt-BR"
          className={cn(
            "doc-prose",
            font,
            next && "prose-next",
            empty === "half" && "empty-half",
            empty === "none" && "empty-none",
          )}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: fixed lab specimen rendered by the reader's own generateHTML pipeline.
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {topics}
      </PaperSurface>
    </section>
  );
}

/** Lab: the article's formatting today vs a proposed spacing scale. */
export function FormatLab({
  html,
  meta,
  topics,
}: {
  html: string;
  meta: ReactNode;
  topics: ReactNode;
}) {
  const [font, setFont] = useState("font-sans");
  const [view, setView] = useState<View>("both");
  const [empty, setEmpty] = useState<Empty>("line");
  const paper = { font, empty, html, meta, topics };

  return (
    <div className="reader-desk min-h-screen px-4 py-10 md:px-8">
      <header className="mx-auto mb-8 flex max-w-5xl flex-col gap-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Formatação de artigos
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            O mesmo caminho do leitor (TipTap → HTML → .doc-prose). A proposta
            é só deste lab: títulos com espaço medido em linhas do corpo,
            títulos empilhados juntos, listas, citação, código e imagem mais
            próximos do texto, e o marca-texto sem empurrar as palavras.
          </p>
        </div>
        <Choice
          legend="Fonte do papel"
          options={[
            ...FONT_OPTIONS.map((f) => ({
              id: f.family,
              label: f.name,
              className: f.family,
            })),
            ...LAB_FONTS,
          ]}
          value={font}
          onChange={setFont}
        />
        <Choice
          legend="Escala"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        <Choice
          legend="Parágrafo vazio (Enter a mais)"
          options={EMPTY}
          value={empty}
          onChange={setEmpty}
        />
      </header>

      <div
        className={cn(
          "flex gap-10 overflow-x-auto pb-6",
          view === "both" ? "2xl:justify-center" : "justify-center",
        )}
      >
        {view !== "next" && <Paper label="Atual" next={false} {...paper} />}
        {view !== "now" && <Paper label="Proposta" next {...paper} />}
      </div>
    </div>
  );
}
