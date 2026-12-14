"use client";

import { PanelLeft, Plus } from "lucide-react";
import { useState } from "react";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { moveNode, removeBranch } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import { type LabPage, PAGES } from "./fixtures";
import { LabContext, LabPostits } from "./lab-context";
import { type BodyLook, LabPageView, type SubpageLook } from "./lab-page";
import { LabTree, type TreeLook } from "./lab-tree";

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-2">
      <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <div className="inline-flex border border-foreground">
        {options.map(([v, text]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cn("h-8 px-3 font-mono text-xs uppercase tracking-wider", value === v ? "bg-foreground text-background" : "hover:bg-muted")}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Lab: the notebook's three areas. Tree (Notion), page with subpages and cells (Jupyter), context panel (un.ms/research). */
export default function NotebookLab() {
  const [pages, setPages] = useState<LabPage[]>(PAGES);
  const [selected, setSelected] = useState("tcc-ref");
  const [treeLook, setTreeLook] = useState<TreeLook>("notion");
  const [subLook, setSubLook] = useState<SubpageLook>("card");
  const [bodyLook, setBodyLook] = useState<BodyLook>("cells");
  const [panel, setPanel] = useState<"tabs" | "postits">("tabs");
  const [sheet, setSheet] = useState(false);
  const [open, setOpen] = useState(["tcc-ref", "rust-own"]);
  const page = pages.find((p) => p.id === selected) ?? pages[0];

  const select = (id: string) => {
    setSelected(id);
    setOpen((o) => (o.includes(id) ? o : [...o, id]));
    setSheet(false);
  };
  const close = (id: string) => {
    const left = open.filter((o) => o !== id);
    setOpen(left);
    if (id === selected && left.length) setSelected(left[Math.max(0, open.indexOf(id) - 1)]);
  };
  const add = (parentId: string | null = null) => {
    const id = `nova-${Date.now()}`;
    setPages((p) => [...p, { id, title: "Sem título", parentId, excerpt: "Página em branco.", edited: "agora" }]);
    select(id);
  };
  const tree = (
    <LabTree
      pages={pages}
      selected={page?.id ?? ""}
      look={treeLook}
      onSelect={select}
      onMove={(id, target, drop) => setPages((p) => moveNode(p, id, target, drop))}
      onRename={(id, title) => setPages((p) => p.map((n) => (n.id === id ? { ...n, title } : n)))}
      onAdd={(parentId) => add(parentId)}
      onArchive={(id) => setPages((p) => removeBranch(p, id))}
    />
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-foreground bg-background px-4 py-3 md:px-10">
        <Choice label="Árvore" value={treeLook} onChange={setTreeLook} options={[["notion", "Lista"], ["folders", "Pastas"]]} />
        <Choice label="Subpágina" value={subLook} onChange={setSubLook} options={[["line", "Linha"], ["card", "Cartão"]]} />
        <Choice label="Corpo" value={bodyLook} onChange={setBodyLook} options={[["text", "Texto"], ["cells", "Células"]]} />
        <Choice label="Painel" value={panel} onChange={setPanel} options={[["tabs", "Abas"], ["postits", "Post-its"]]} />
      </div>
      <main className="grid w-full gap-6 px-4 py-6 md:px-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_20rem] 2xl:grid-cols-[18rem_minmax(0,1fr)_22rem]">
        <div className="hidden self-start lg:sticky lg:top-20 lg:block">{tree}</div>
        <div className="min-w-0">
          <Sheet open={sheet} onOpenChange={setSheet}>
            <SheetTrigger render={<button type="button" className="mb-4 inline-flex h-9 items-center gap-2 border border-foreground px-3 font-mono text-xs uppercase tracking-wider lg:hidden" />}>
              <PanelLeft className="size-4" />
              Páginas
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-4">
              <SheetTitle className="sr-only">Páginas</SheetTitle>
              {tree}
            </SheetContent>
          </Sheet>
          {page ? (
            <LabPageView pages={pages} page={page} open={open} onClose={close} subLook={subLook} bodyLook={bodyLook} onOpen={select} />
          ) : (
            <div className="background-texture flex min-h-[60svh] flex-col items-start justify-center gap-4 border-2 border-dashed border-foreground/40 bg-light px-8 dark:bg-dark md:px-12">
              <h1 className="font-serif text-3xl">Caderno vazio</h1>
              <p className="max-w-md text-sm text-muted-foreground">Crie a primeira página. Dentro dela cabem outras páginas, texto e células de código.</p>
              <ChamferButton type="button" onClick={() => add()} className="bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85">
                <Plus className="size-4" />
                Nova página
              </ChamferButton>
            </div>
          )}
        </div>
        {page && (
          <div className="self-start lg:col-start-2 xl:sticky xl:top-20 xl:col-start-auto">
            {panel === "tabs" ? <LabContext /> : <LabPostits />}
          </div>
        )}
      </main>
    </>
  );
}
