"use client";

import { PanelLeft, PanelRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { moveNode, removeBranch } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import { type LabPage, PAGES } from "./fixtures";
import { LabContext } from "./lab-context";
import { type GutterLook, LabPageView, type SubpageLook } from "./lab-page";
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

const CARD = "background-texture rounded-2xl bg-background text-foreground shadow-lg";

/** A side column that only opens from its tab, which hangs on the screen edge (not the paper), like the editor's Temas/Design tabs. */
function Drawer({ side, label, icon, open, onToggle, children }: { side: "left" | "right"; label: string; icon: React.ReactNode; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const left = side === "left";
  return (
    <>
      <aside
        aria-label={label}
        inert={!open}
        className={cn(
          "fixed inset-y-0 z-50 w-80 max-w-[85vw] overflow-y-auto overscroll-contain p-3 transition-transform duration-300 ease-out [scrollbar-width:thin] motion-reduce:transition-none",
          left ? "left-0" : "right-0",
          open ? "translate-x-0" : left ? "-translate-x-full" : "translate-x-full",
        )}
      >
        {children}
      </aside>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn(
          "letterhead-grain-noise letterhead-grain-overlay fixed top-1/2 z-50 flex -translate-y-1/2 items-center gap-1.5 border border-foreground px-1.5 py-3 font-mono text-xs uppercase tracking-wider transition-[left,right,background-color] duration-300 ease-out outline-none [writing-mode:vertical-rl] focus-visible:ring-2 focus-visible:ring-foreground motion-reduce:transition-none [&_svg]:size-3.5",
          left ? "rotate-180 rounded-l-xs border-r-0" : "rounded-l-xs border-r-0",
          left ? (open ? "left-[min(20rem,85vw)]" : "left-0") : open ? "right-[min(20rem,85vw)]" : "right-0",
          open ? "bg-background text-foreground" : "bg-foreground text-background hover:bg-foreground/90",
        )}
      >
        {icon}
        {label}
      </button>
    </>
  );
}

/** Lab: the notebook's three areas. Tree (Notion), page with subpages and cells (Jupyter), context panel (un.ms/research). */
export default function NotebookLab() {
  const [pages, setPages] = useState<LabPage[]>(PAGES);
  const [selected, setSelected] = useState("tcc-ref");
  const [treeLook, setTreeLook] = useState<TreeLook>("memo");
  const [subLook, setSubLook] = useState<SubpageLook>("card");
  const [gutter, setGutter] = useState<GutterLook>("icons");
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [open, setOpen] = useState(["tcc-ref", "rust-own"]);
  const page = pages.find((p) => p.id === selected) ?? pages[0];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setLeftOpen(false);
      setRightOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const select = (id: string) => {
    setSelected(id);
    setOpen((o) => (o.includes(id) ? o : [...o, id]));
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
        <Choice label="Árvore" value={treeLook} onChange={setTreeLook} options={[["memo", "Sumário"], ["notion", "Lista"], ["folders", "Pastas"]]} />
        <Choice label="Subpágina" value={subLook} onChange={setSubLook} options={[["line", "Linha"], ["card", "Cartão"]]} />
        <Choice label="Gutter" value={gutter} onChange={setGutter} options={[["icons", "Ícones"], ["hover", "Ao passar"]]} />
      </div>
      <main className="w-full px-4 py-6 md:px-10">
        {page ? (
          <LabPageView pages={pages} page={page} open={open} onClose={close} subLook={subLook} gutter={gutter} onOpen={select} />
        ) : (
          <div className="background-texture mx-auto flex min-h-[60svh] max-w-[56rem] flex-col items-start justify-center gap-4 border border-dashed border-foreground/40 bg-light px-8 dark:bg-dark md:px-12">
            <h1 className="font-serif text-3xl">Caderno vazio</h1>
            <p className="max-w-md text-sm text-muted-foreground">Crie a primeira página. Dentro dela cabem outras páginas, texto e células de código.</p>
            <ChamferButton type="button" onClick={() => add()} className="bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85">
              <Plus className="size-4" />
              Nova página
            </ChamferButton>
          </div>
        )}
      </main>
      <Drawer side="left" label="Páginas" icon={<PanelLeft />} open={leftOpen} onToggle={() => setLeftOpen((o) => !o)}>
        {treeLook === "memo" ? tree : <div className={cn(CARD, "p-3")}>{tree}</div>}
      </Drawer>
      {page && (
        <Drawer side="right" label="Anotações" icon={<PanelRight />} open={rightOpen} onToggle={() => setRightOpen((o) => !o)}>
          <div className={cn(CARD, "pb-4")}>
            <LabContext />
          </div>
        </Drawer>
      )}
    </>
  );
}
