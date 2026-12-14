"use client";

import { PanelLeft } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { moveNode, removeBranch } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import { type LabPage, PAGES } from "./fixtures";
import { LabContext } from "./lab-context";
import { type BodyLook, LabPageView, type SubpageLook } from "./lab-page";
import { LabTree, type TreeLook } from "./lab-tree";

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex items-center gap-2">
      <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground">{label}</span>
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
  const [sheet, setSheet] = useState(false);
  const page = pages.find((p) => p.id === selected) ?? pages[0];

  const select = (id: string) => {
    setSelected(id);
    setSheet(false);
  };
  const tree = (
    <LabTree
      pages={pages}
      selected={page?.id ?? ""}
      look={treeLook}
      onSelect={select}
      onMove={(id, target, drop) => setPages((p) => moveNode(p, id, target, drop))}
      onRename={(id, title) => setPages((p) => p.map((n) => (n.id === id ? { ...n, title } : n)))}
      onAdd={(parentId) => {
        const id = `nova-${Date.now()}`;
        setPages((p) => [...p, { id, title: "Sem título", parentId, excerpt: "Página em branco.", edited: "agora" }]);
        setSelected(id);
      }}
      onArchive={(id) => setPages((p) => removeBranch(p, id))}
    />
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-foreground bg-background px-4 py-3 md:px-10">
        <Choice label="Árvore" value={treeLook} onChange={setTreeLook} options={[["notion", "Lista"], ["folders", "Pastas"]]} />
        <Choice label="Subpágina" value={subLook} onChange={setSubLook} options={[["line", "Linha"], ["card", "Cartão"]]} />
        <Choice label="Corpo" value={bodyLook} onChange={setBodyLook} options={[["text", "Texto"], ["cells", "Células"]]} />
      </div>
      <main className="grid w-full gap-6 px-4 py-6 md:px-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_20rem]">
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
          {page ? <LabPageView pages={pages} page={page} subLook={subLook} bodyLook={bodyLook} onOpen={select} /> : <p className="text-muted-foreground">Nenhuma página.</p>}
        </div>
        <div className="self-start lg:col-start-2 xl:sticky xl:top-20 xl:col-start-auto">
          <LabContext />
        </div>
      </main>
    </>
  );
}
