"use client";

import { PanelLeft, PanelRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { INK } from "@/components/profile/folder-tabs";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { moveNode, removeBranch } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import { type LabPage, PAGES } from "./fixtures";
import { LabContext } from "./lab-context";
import { type GutterLook, LabPageView, type SubpageLook } from "./lab-page";
import { LabReader } from "./lab-reader";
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

// The doc tabs' dip turned on its side: the tab's face curves back into the screen edge.
const EDGE = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 56' preserveAspectRatio='none'><path d='M0 0C0 28 40 28 40 56H0Z'/></svg>")}")`;

function EdgeCurve({ left, bottom, skin }: { left: boolean; bottom?: boolean; skin: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative block h-10 self-stretch", skin, !left && "-scale-x-100", bottom ? "-mt-px -scale-y-100" : "-mb-px")}
      style={{ maskImage: EDGE, WebkitMaskImage: EDGE, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
    />
  );
}

// Below the chrome on top (the lab bar here, the navbar in the app), down to the bottom of the screen.
const BELOW_CHROME = "top-0 bottom-0 lg:top-17";

/**
 * A side column that opens only from its tab. The tab rides on the column's edge, so it sits on the screen edge
 * while closed and stays glued to the column when open, like the editor's Temas/Design tabs.
 */
function Drawer({ side, label, icon, open, onToggle, children }: { side: "left" | "right"; label: string; icon: React.ReactNode; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  const left = side === "left";
  // Open, the tab wears the column's paper; a drop-shadow outline carries the column's 1px edge around its curves.
  const skin = open ? "background-texture bg-background text-foreground" : INK;
  return (
    <aside
      aria-label={label}
      className={cn(
        "fixed z-50 w-80 max-w-[85vw] border-foreground bg-background text-foreground shadow-xl transition-transform duration-300 ease-out motion-reduce:transition-none",
        BELOW_CHROME,
        left ? "left-0 border-r" : "right-0 border-l",
        open ? "translate-x-0" : left ? "-translate-x-full shadow-none" : "translate-x-full shadow-none",
      )}
    >
      <div inert={!open} className="background-texture h-full overflow-y-auto overscroll-contain [scrollbar-width:thin]">
        {children}
      </div>
      <div
        className={cn(
          "absolute top-6 flex flex-col",
          left ? "left-[calc(100%-1px)]" : "right-[calc(100%-1px)]",
          open && (left ? "drop-shadow-[1px_0_0_var(--foreground)]" : "drop-shadow-[-1px_0_0_var(--foreground)]"),
        )}
      >
        <EdgeCurve left={left} skin={skin} />
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={cn(
            skin,
            "relative flex items-center gap-1.5 px-2 py-4 font-mono text-xs uppercase tracking-wider outline-none [writing-mode:vertical-rl] focus-visible:underline [&_svg]:size-3.5",
            left && "rotate-180",
          )}
        >
          {icon}
          {label}
        </button>
        <EdgeCurve left={left} bottom skin={skin} />
      </div>
    </aside>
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
  const [reading, setReading] = useState<number | null>(null);
  const [open, setOpen] = useState(["tcc-ref", "rust-own"]);
  const page = pages.find((p) => p.id === selected) ?? pages[0];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setLeftOpen(false);
      setRightOpen(false);
      setReading(null);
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
      <div className="sticky top-0 z-40 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-foreground bg-background px-4 py-3 md:px-10 lg:h-17 lg:py-0">
        <Choice label="Árvore" value={treeLook} onChange={setTreeLook} options={[["memo", "Sumário"], ["notion", "Lista"], ["folders", "Pastas"]]} />
        <Choice label="Subpágina" value={subLook} onChange={setSubLook} options={[["line", "Linha"], ["card", "Cartão"]]} />
        <Choice label="Gutter" value={gutter} onChange={setGutter} options={[["icons", "Ícones"], ["hover", "Ao passar"]]} />
      </div>
      <main className={cn("w-full px-4 py-6 md:px-10", reading !== null && "lg:grid lg:grid-cols-2 lg:items-start lg:gap-6")}>
        {page ? (
          <LabPageView pages={pages} page={page} open={open} onClose={close} subLook={subLook} gutter={gutter} onOpen={select} onOpenSource={setReading} />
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
        {reading !== null && (
          <div className="fixed inset-0 z-[60] bg-background p-3 lg:sticky lg:top-23 lg:inset-auto lg:z-auto lg:h-[calc(100svh-7rem)] lg:bg-transparent lg:p-0">
            <LabReader key={reading} index={reading} onClose={() => setReading(null)} />
          </div>
        )}
      </main>
      <Drawer side="left" label="Páginas" icon={<PanelLeft />} open={leftOpen} onToggle={() => setLeftOpen((o) => !o)}>
        {treeLook === "memo" ? tree : <div className="p-3">{tree}</div>}
      </Drawer>
      {page && (
        <Drawer side="right" label="Anotações" icon={<PanelRight />} open={rightOpen} onToggle={() => setRightOpen((o) => !o)}>
          <LabContext />
        </Drawer>
      )}
    </>
  );
}
