"use client";

import { ArrowUpRight, Clock, Files, Lock, Quote, StickyNote, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { CodeFrame, FRAME } from "@/components/reader/code-frame";
import { CodeLines } from "@/components/reader/code-lines";
import { Dip, INK, SHUT } from "@/components/profile/folder-tabs";
import { CornerMarkers } from "@/components/ui/corner-frame";
import { childrenOf } from "@/features/notebook/tree-model";
import { highlightCode } from "@/lib/highlighter";
import { cn } from "@/lib/utils";
import { CELLS, type LabPage, NOTES, SOURCES } from "./fixtures";
import { NoteBlock, SourceBlock } from "./lab-blocks";

export type SubpageLook = "line" | "card";
export type GutterLook = "icons" | "hover";

const LABEL = "font-mono text-xs uppercase tracking-widest";

function Subpages({ pages, parent, look, onOpen }: { pages: LabPage[]; parent: string; look: SubpageLook; onOpen: (id: string) => void }) {
  const kids = childrenOf(pages, parent);
  if (!kids.length) return null;
  const inside = (id: string) => childrenOf(pages, id).length;
  if (look === "line")
    return (
      <ul className="flex flex-col border-y border-foreground/20">
        {kids.map((p) => (
          <li key={p.id} className="border-b border-foreground/10 last:border-b-0">
            <button type="button" onClick={() => onOpen(p.id)} className="group flex w-full items-baseline gap-3 py-2.5 text-left">
              <span className="font-medium underline decoration-foreground/30 underline-offset-4 group-hover:decoration-foreground">{p.title}</span>
              {inside(p.id) > 0 && <span className={cn(LABEL, "text-muted-foreground")}>+{inside(p.id)}</span>}
              <ArrowUpRight className="ml-auto size-4 shrink-0 self-center opacity-50 transition-opacity group-hover:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {kids.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            onClick={() => onOpen(p.id)}
            className="group flex h-full w-full flex-col gap-2 rounded-xs border border-foreground bg-background p-4 text-left transition-[transform,box-shadow] duration-200 ease-out hover:translate-x-1 hover:-translate-y-1 hover:shadow-[-1px_1px,-2px_2px,-3px_3px,-4px_4px] motion-reduce:transition-none"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="text-base font-semibold leading-snug">{p.title}</span>
              <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
            </span>
            <span className="line-clamp-2 font-serif text-base leading-snug text-muted-foreground">{p.excerpt}</span>
            <span className={cn(LABEL, "mt-auto pt-2 text-muted-foreground")}>
              {inside(p.id) > 0 ? `${inside(p.id)} ${inside(p.id) === 1 ? "página" : "páginas"} dentro · ` : ""}editada {p.edited}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function useHighlighted(code: string, language: string) {
  const [lines, setLines] = useState<ReactNode[] | null>(null);
  useEffect(() => {
    let live = true;
    highlightCode(code, language).then((l) => live && setLines(l));
    return () => {
      live = false;
    };
  }, [code, language]);
  return lines;
}

const CODE_OPTIONS = { filename: null, highlight: null, start: null, lineNumbers: true, caption: null, error: false };

/** The article's code block, then the result in the same frame, as a notebook output. */
function Code({ body, lang, output }: { body: string; lang: string; output: string }) {
  const lines = useHighlighted(body, lang);
  return (
    <div className="min-w-0 [&>[data-slot=code-block]]:my-0">
      <CodeFrame code={body} language={lang} options={CODE_OPTIONS}>
        <CodeLines code={body} language={lang} highlighted={lines} />
      </CodeFrame>
      <div className={cn(FRAME.shell, "mt-2 mb-0")}>
        <div className={FRAME.header}>
          <span className={FRAME.label}>Saída</span>
        </div>
        <pre className={cn(FRAME.panel, "overflow-x-auto font-mono")}>{output}</pre>
      </div>
    </div>
  );
}

type Cell = { id: string; label: string; mark: ReactNode; body: ReactNode };
type Item = { kind: "text" | "h2"; body: string } | ({ kind: "cell" } & Cell);

/**
 * A block that isn't running text: selectable as a whole, framed by corner marks when active.
 * From md the gutter hangs in the paper's margin, so text and blocks share one left edge.
 */
function CellRow({ cell, active, gutter, onSelect }: { cell: Cell; active: boolean; gutter: GutterLook; onSelect: () => void }) {
  return (
    <div
      role="group"
      aria-label={cell.label}
      tabIndex={0}
      onFocus={onSelect}
      onClick={onSelect}
      className="group/cell my-8 outline-none md:-ml-14 md:grid md:grid-cols-[3.5rem_minmax(0,1fr)]"
    >
      <span
        aria-hidden
        className={cn(
          "hidden justify-end pt-1.5 pr-3 font-mono text-xs tabular-nums transition-opacity md:flex [&_svg]:size-4",
          active ? "text-foreground" : "text-muted-foreground",
          gutter === "hover" && !active && "opacity-0 group-hover/cell:opacity-100",
        )}
      >
        {cell.mark}
      </span>
      <div className="relative min-w-0">
        {active && <CornerMarkers cornerSize="sm" color="var(--foreground)" cornerOpacity={1} cornerOffset={-10} />}
        {cell.body}
      </div>
    </div>
  );
}

function Body({ items, gutter }: { items: Item[]; gutter: GutterLook }) {
  const [active, setActive] = useState<string>();
  return (
    <>
      {items.map((it, i) =>
        it.kind === "cell" ? (
          <CellRow key={it.id} cell={it} active={active === it.id} gutter={gutter} onSelect={() => setActive(it.id)} />
        ) : it.kind === "h2" ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed fixture list
          <h2 key={i} className="mt-12 mb-4 font-serif text-2xl md:text-3xl">
            {it.body}
          </h2>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed fixture list
          <p key={i} className="doc-prose my-4 max-w-prose font-serif">
            {it.body}
          </p>
        ),
      )}
    </>
  );
}

type ViewProps = {
  pages: LabPage[];
  page: LabPage;
  open: string[];
  subLook: SubpageLook;
  gutter: GutterLook;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
  onOpenSource: (index: number) => void;
};

/** Open documents as folder tabs; the first sits square on the left, like the editor's. Each carries the private lock. */
function DocTabs({ pages, page, open, onOpen, onClose }: Pick<ViewProps, "pages" | "page" | "open" | "onOpen" | "onClose">) {
  const docs = open.map((id) => pages.find((p) => p.id === id)).filter((p): p is LabPage => !!p);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [page.id]);
  return (
    <div>
      <div ref={listRef} role="tablist" aria-label="Documentos abertos" className="flex items-end gap-10 overflow-x-auto pr-12 [scrollbar-width:none] sm:gap-14">
        {docs.map((doc, i) => {
          const on = doc.id === page.id;
          return (
            <div key={doc.id} className={cn("group relative flex shrink-0 items-center gap-1.5", i === 0 ? "rounded-tl-xl pl-4" : "", on ? cn("z-1 h-10", INK) : cn("h-8", SHUT))}>
              {i > 0 && <Dip side="left" on={on} />}
              <Lock aria-label="Privado" className="relative size-3 shrink-0 opacity-70" />
              <button
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onOpen(doc.id)}
                className={cn("relative max-w-44 truncate font-mono text-xs outline-none focus-visible:underline", on ? "font-bold" : "hover:text-foreground")}
              >
                {doc.title}
              </button>
              {docs.length > 1 && (
                <button
                  type="button"
                  aria-label={`Fechar ${doc.title}`}
                  onClick={() => onClose(doc.id)}
                  className={cn("relative grid size-5 place-items-center rounded-xs", on ? "hover:bg-background/20" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-foreground/10")}
                >
                  <X className="size-3" />
                </button>
              )}
              <Dip side="right" on={on} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LabPageView({ pages, page, open, subLook, gutter, onOpen, onClose, onOpenSource }: ViewProps) {
  let run = 0;
  const code = CELLS.filter((c) => c.kind === "code");
  const items: Item[] = [
    { kind: "text", body: page.excerpt },
    { kind: "cell", id: "fonte-0", label: "Fonte", mark: <Quote />, body: <SourceBlock source={SOURCES[0]} id="fonte-0" onOpen={() => onOpenSource(0)} /> },
    { kind: "text", body: "Isso conversa com a escala SUS: a identidade não pode custar a tarefa. O teste com cinco pessoas basta para achar os problemas graves." },
    ...NOTES.slice(0, 1).map((n) => ({ kind: "cell" as const, id: n.id, label: "Nota", mark: <StickyNote />, body: <NoteBlock id={n.id} title={n.title} color={n.color}>{n.body}</NoteBlock> })),
    ...SOURCES.slice(1).map((s, i) => ({ kind: "cell" as const, id: `fonte-${i + 1}`, label: "Fonte", mark: <Quote />, body: <SourceBlock source={s} id={`fonte-${i + 1}`} onOpen={() => onOpenSource(i + 1)} /> })),
    ...NOTES.slice(1).map((n) => ({ kind: "cell" as const, id: n.id, label: "Nota", mark: <StickyNote />, body: <NoteBlock id={n.id} title={n.title} color={n.color}>{n.body}</NoteBlock> })),
    ...(childrenOf(pages, page.id).length
      ? [{ kind: "cell" as const, id: "subpaginas", label: "Subpáginas", mark: <Files />, body: <Subpages pages={pages} parent={page.id} look={subLook} onOpen={onOpen} /> }]
      : []),
    { kind: "h2", body: "Exemplo em código" },
    ...CELLS.flatMap((c, i): Item[] =>
      c.kind === "code"
        ? [{ kind: "cell", id: `codigo-${i}`, label: `Código ${++run} de ${code.length}`, mark: `[${run}]`, body: <Code body={c.body} lang={c.lang} output={c.output} /> }]
        : [{ kind: "text", body: c.body }],
    ),
  ];
  return (
    <article className="mx-auto w-full max-w-[56rem]">
      <DocTabs pages={pages} page={page} open={open} onOpen={onOpen} onClose={onClose} />
      <div className="background-texture relative rounded-b-2xl border border-foreground bg-light px-5 py-8 dark:bg-dark md:px-12 md:py-12">
        <div className="pointer-events-none absolute top-4 right-4 hidden md:flex">
          <span className={cn(LABEL, "flex items-center gap-1.5 rounded-xs border border-foreground/20 bg-background/80 px-2 py-1 text-muted-foreground backdrop-blur-sm")}>
            <Clock className="size-3" />
            Editada {page.edited}
          </span>
        </div>
        <h1 className="font-serif md:max-w-[calc(100%-11rem)] text-4xl leading-[1.05] text-balance md:text-5xl">{page.title}</h1>
        <p className={cn(LABEL, "mt-3 flex items-center gap-1.5 text-muted-foreground md:hidden")}>
          <Clock className="size-3" />
          Editada {page.edited}
        </p>
        <div className="mt-5">
          <Body items={items} gutter={gutter} />
        </div>
      </div>
    </article>
  );
}
