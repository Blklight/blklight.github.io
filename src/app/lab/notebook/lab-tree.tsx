"use client";

import { Archive, ChevronRight, FileText, Plus } from "lucide-react";
import { type DragEvent, useState } from "react";
import { childrenOf, type Drop, isDescendant } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";
import type { LabPage } from "./fixtures";

export type TreeLook = "notion" | "folders";

type Props = {
  pages: LabPage[];
  selected: string;
  look: TreeLook;
  onSelect: (id: string) => void;
  onMove: (id: string, targetId: string, drop: Drop) => void;
  onRename: (id: string, title: string) => void;
  onAdd: (parentId: string | null) => void;
  onArchive: (id: string) => void;
};

function dropZone(e: DragEvent<HTMLElement>): Drop {
  const r = e.currentTarget.getBoundingClientRect();
  const y = (e.clientY - r.top) / r.height;
  return y < 0.25 ? "before" : y > 0.75 ? "after" : "inside";
}

/** Page tree for the lab: click opens, double click renames, drag to reorder (top/bottom edge) or nest (middle). */
export function LabTree(props: Props) {
  const { pages, look, onAdd } = props;
  const [open, setOpen] = useState<Set<string>>(() => new Set(pages.filter((p) => !p.parentId).map((p) => p.id)));
  const [dragging, setDragging] = useState<string>();
  const [over, setOver] = useState<{ id: string; drop: Drop }>();
  const [editing, setEditing] = useState<string>();

  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const rows = (parentId: string | null, depth: number, prefix: string): React.ReactNode =>
    childrenOf(pages, parentId).map((page, i) => {
      const kids = childrenOf(pages, page.id);
      const expanded = open.has(page.id);
      const number = `${prefix}${String(i + 1).padStart(2, "0")}`;
      const blocked = dragging && (dragging === page.id || isDescendant(pages, page.id, dragging));
      const hit = over?.id === page.id && !blocked ? over.drop : undefined;
      return (
        <li key={page.id} role="treeitem" aria-level={depth + 1} aria-expanded={kids.length ? expanded : undefined} aria-selected={props.selected === page.id}>
          <div
            draggable={editing !== page.id}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", page.id);
              e.dataTransfer.effectAllowed = "move";
              setDragging(page.id);
            }}
            onDragEnd={() => {
              setDragging(undefined);
              setOver(undefined);
            }}
            onDragOver={(e) => {
              if (blocked) return;
              e.preventDefault();
              setOver({ id: page.id, drop: dropZone(e) });
            }}
            onDragLeave={() => setOver((o) => (o?.id === page.id ? undefined : o))}
            onDrop={(e) => {
              e.preventDefault();
              if (dragging && !blocked) props.onMove(dragging, page.id, dropZone(e));
              if (dropZone(e) === "inside") setOpen((s) => new Set(s).add(page.id));
              setDragging(undefined);
              setOver(undefined);
            }}
            style={{ paddingLeft: `${depth * (look === "notion" ? 0.875 : 1.25) + 0.25}rem` }}
            className={cn(
              "group relative flex h-8 items-center gap-1 pr-1",
              look === "notion" ? "rounded-sm text-sm" : "border-b border-foreground/15 font-mono text-xs",
              props.selected === page.id
                ? look === "notion"
                  ? "bg-muted font-medium"
                  : "bg-foreground text-background"
                : "hover:bg-muted",
              dragging === page.id && "opacity-40",
              hit === "inside" && "ring-2 ring-primary ring-inset",
              hit === "before" && "before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-primary",
              hit === "after" && "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary",
            )}
          >
            <button
              type="button"
              aria-label={expanded ? "Recolher" : "Expandir"}
              onClick={() => toggle(page.id)}
              className={cn("grid size-5 shrink-0 place-items-center", !kids.length && "invisible")}
            >
              <ChevronRight className={cn("size-3.5 transition-transform", expanded && "rotate-90")} />
            </button>
            {look === "notion" ? (
              <FileText className="size-3.5 shrink-0 opacity-60" />
            ) : (
              <span className="shrink-0 tabular-nums opacity-60">{number}</span>
            )}
            {editing === page.id ? (
              <input
                autoFocus
                defaultValue={page.title}
                aria-label="Título da página"
                onBlur={(e) => {
                  props.onRename(page.id, e.currentTarget.value.trim() || page.title);
                  setEditing(undefined);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setEditing(undefined);
                }}
                className="h-6 min-w-0 flex-1 border border-foreground bg-background px-1 text-foreground"
              />
            ) : (
              <button type="button" onClick={() => props.onSelect(page.id)} onDoubleClick={() => setEditing(page.id)} className="min-w-0 flex-1 truncate text-left">
                {page.title}
              </button>
            )}
            <span className="hidden shrink-0 gap-0.5 group-focus-within:flex group-hover:flex">
              <button
                type="button"
                aria-label={`Nova página dentro de ${page.title}`}
                onClick={() => {
                  props.onAdd(page.id);
                  setOpen((s) => new Set(s).add(page.id));
                }}
                className="grid size-6 place-items-center hover:bg-foreground/10"
              >
                <Plus className="size-3.5" />
              </button>
              <button type="button" aria-label={`Arquivar ${page.title}`} onClick={() => props.onArchive(page.id)} className="grid size-6 place-items-center hover:bg-foreground/10">
                <Archive className="size-3.5" />
              </button>
            </span>
          </div>
          {kids.length > 0 && expanded && (
            <ul role="group" className={cn(look === "folders" && "border-l border-foreground/30 ml-3")}>
              {rows(page.id, depth + 1, `${number}.`)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <nav aria-label="Páginas" className={cn("flex flex-col", look === "folders" && "background-texture border-2 border-foreground bg-light dark:bg-dark")}>
      <div
        className={cn(
          "flex items-center justify-between",
          look === "notion"
            ? "mb-1 px-1 font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground"
            : "letterhead-grain-noise letterhead-grain-overlay bg-foreground px-3 py-2 font-mono text-xs uppercase tracking-widest text-background",
        )}
      >
        <span>Caderno</span>
        <button type="button" aria-label="Nova página" onClick={() => onAdd(null)} className="grid size-6 place-items-center hover:opacity-70">
          <Plus className="size-3.5" />
        </button>
      </div>
      <ul role="tree" aria-label="Árvore de páginas" className={cn(look === "folders" && "py-1")}>
        {rows(null, 0, "")}
      </ul>
    </nav>
  );
}
