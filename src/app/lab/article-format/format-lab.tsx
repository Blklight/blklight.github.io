"use client";

import { type ReactNode, useState } from "react";
import { FONT_OPTIONS } from "@/components/document/constants";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";

const EMPTY = [
  { id: "line", label: "Linha inteira (hoje)" },
  { id: "half", label: "Meia linha" },
  { id: "none", label: "Esconder" },
] as const;

/** Display faces on trial for the serif typography's titles. */
const HEADS = [
  { id: "", label: "Mesma do corpo (hoje)" },
  { id: "head-playfair", label: "Playfair Display" },
  { id: "head-dm", label: "DM Serif Display" },
] as const;
type Head = (typeof HEADS)[number]["id"];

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
  font,
  head,
  empty,
  body,
  meta,
  topics,
}: {
  label: string;
  font: string;
  head: Head;
  empty: Empty;
  body: ReactNode;
  meta: ReactNode;
  topics: ReactNode;
}) {
  return (
    <section aria-label={label} className="w-full max-w-[48rem] shrink-0">
      <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <PaperSurface
        className={cn("bg-background shadow-xl", font === "font-serif" && head)}
        as="article"
        paperColors={null}
        paperTexture={{ type: "none", opacity: 0 }}
        textureStyle={{}}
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
            empty === "half" && "empty-half",
            empty === "none" && "empty-none",
          )}
        >
          {body}
        </div>
        {topics}
      </PaperSurface>
    </section>
  );
}

/** Lab: the article's formatting today vs a proposed spacing scale. */
export function FormatLab({
  body,
  meta,
  topics,
}: {
  body: ReactNode;
  meta: ReactNode;
  topics: ReactNode;
}) {
  const [font, setFont] = useState("font-serif");
  const [head, setHead] = useState<Head>("");
  const [empty, setEmpty] = useState<Empty>("line");
  const paper = { font, head, empty, body, meta, topics };

  return (
    <div className="reader-desk min-h-screen px-4 py-10 md:px-8">
      <header className="mx-auto mb-8 flex max-w-5xl flex-col gap-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Formatação de artigos
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            O mesmo caminho do leitor (TipTap → HTML → .doc-prose), com o
            espaçamento em uso nos artigos.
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
          ]}
          value={font}
          onChange={setFont}
        />
        <Choice
          legend="Títulos (só na serifada)"
          options={HEADS}
          value={head}
          onChange={setHead}
        />
        <Choice
          legend="Parágrafo vazio (Enter a mais)"
          options={EMPTY}
          value={empty}
          onChange={setEmpty}
        />
      </header>

      <div className="flex justify-center pb-6">
        <Paper label="Artigo" {...paper} />
      </div>
    </div>
  );
}
