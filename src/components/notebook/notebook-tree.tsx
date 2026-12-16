"use client";

import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  Highlighter,
  Plus,
  Waypoints,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type DragEvent, type ReactNode, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ChamferButton } from "@/components/ui/chamfer-button";
import {
  childrenOf,
  type Drop,
  isDescendant,
} from "@/features/notebook/tree-model";
import type { NotebookPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";
import { PageMenu } from "./page-menu";
import { PageSearch } from "./page-search";

type Props = {
  pages: NotebookPage[];
  selected?: string;
  onSelect: (id: string) => void;
  onMove: (id: string, targetId: string, drop: Drop) => void;
  onRename: (id: string, title: string) => void;
  onAdd: (parentId: string | null) => void;
  onArchive: (id: string) => void;
};

/** Top quarter drops before, bottom quarter after, the middle nests inside. */
function dropZone(e: DragEvent<HTMLElement>): Drop {
  const r = e.currentTarget.getBoundingClientRect();
  const y = (e.clientY - r.top) / r.height;
  return y < 0.25 ? "before" : y > 0.75 ? "after" : "inside";
}

const ACTION =
  "grid size-6 place-items-center rounded-xs hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-foreground";

/**
 * The page tree, set like the dossier's memo: big title, mono meta line, numbered ruled rows (1., 1.1.).
 * Click opens, double click renames, drag to reorder (top/bottom edge) or nest (middle).
 */
export function NotebookTree({
  pages,
  selected,
  onSelect,
  onMove,
  onRename,
  onAdd,
  onArchive,
}: Props) {
  const t = useTranslations("notebook.tree");
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(pages.filter((p) => !p.parentId).map((p) => p.id)),
  );
  const [dragging, setDragging] = useState<string>();
  const [over, setOver] = useState<{ id: string; drop: Drop }>();
  const [editing, setEditing] = useState<string>();
  const [archiving, setArchiving] = useState<NotebookPage>();

  const expand = (id: string) => setOpen((s) => new Set(s).add(id));
  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const endDrag = () => {
    setDragging(undefined);
    setOver(undefined);
  };

  const rows = (
    parentId: string | null,
    depth: number,
    prefix = "",
  ): ReactNode =>
    childrenOf(pages, parentId).map((page, i) => {
      const kids = childrenOf(pages, page.id);
      const expanded = open.has(page.id);
      const number = `${prefix}${i + 1}.`;
      const blocked =
        !!dragging &&
        (dragging === page.id || isDescendant(pages, page.id, dragging));
      const hit = over?.id === page.id && !blocked ? over.drop : undefined;
      const current = selected === page.id;
      return (
        <li key={page.id}>
          <div
            draggable={editing !== page.id}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", page.id);
              e.dataTransfer.effectAllowed = "move";
              setDragging(page.id);
            }}
            onDragEnd={endDrag}
            onDragOver={(e) => {
              if (!dragging || blocked) return;
              e.preventDefault();
              setOver({ id: page.id, drop: dropZone(e) });
            }}
            onDragLeave={() =>
              setOver((o) => (o?.id === page.id ? undefined : o))
            }
            onDrop={(e) => {
              e.preventDefault();
              const drop = dropZone(e);
              if (dragging && !blocked) onMove(dragging, page.id, drop);
              if (drop === "inside") expand(page.id);
              endDrag();
            }}
            className={cn(
              "group relative flex items-center gap-1 border-b-2 pt-3 pb-1 pr-1 font-mono text-xs uppercase tracking-wider",
              current
                ? "border-foreground font-bold"
                : "border-foreground/20 text-foreground/75 hover:border-foreground/50",
              dragging === page.id && "opacity-40",
              hit === "inside" && "ring-2 ring-foreground ring-inset",
              hit === "before" &&
                "before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-foreground",
              hit === "after" &&
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-foreground",
            )}
          >
            <button
              type="button"
              aria-label={expanded ? t("collapse") : t("expand")}
              aria-expanded={expanded}
              onClick={() => toggle(page.id)}
              className={cn(
                "relative grid size-5 shrink-0 place-items-center pointer-coarse:before:absolute pointer-coarse:before:-inset-2.5",
                !kids.length && "invisible",
              )}
            >
              <ChevronRight
                className={cn(
                  "size-3.5 transition-transform motion-reduce:transition-none",
                  expanded && "rotate-90",
                )}
              />
            </button>
            <span
              aria-hidden
              className="shrink-0 tabular-nums text-muted-foreground"
            >
              {number}
            </span>
            {editing === page.id ? (
              <input
                autoFocus
                defaultValue={page.title}
                aria-label={t("titleLabel")}
                onBlur={(e) => {
                  const title = e.currentTarget.value.trim();
                  if (title && title !== page.title) onRename(page.id, title);
                  setEditing(undefined);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setEditing(undefined);
                }}
                className="h-6 min-w-0 flex-1 border border-foreground bg-background px-1 normal-case tracking-normal text-foreground"
              />
            ) : (
              <button
                type="button"
                aria-current={current ? "page" : undefined}
                onClick={() => onSelect(page.id)}
                onDoubleClick={() => setEditing(page.id)}
                className="min-w-0 flex-1 text-left leading-snug outline-none focus-visible:underline pointer-coarse:-my-2 pointer-coarse:py-2"
              >
                {page.title || t("untitled")}
              </button>
            )}
            {editing !== page.id && (
              <PageMenu
                page={page}
                pages={pages}
                onAdd={() => {
                  onAdd(page.id);
                  expand(page.id);
                }}
                onRename={() => setEditing(page.id)}
                onMove={(targetId, drop) => {
                  onMove(page.id, targetId, drop);
                  if (drop === "inside") expand(targetId);
                }}
                onArchive={() => setArchiving(page)}
              />
            )}
            <span className="hidden shrink-0 gap-0.5 group-focus-within:flex group-hover:flex pointer-coarse:hidden!">
              <button
                type="button"
                aria-label={t("addInside", { title: page.title })}
                onClick={() => {
                  onAdd(page.id);
                  expand(page.id);
                }}
                className={ACTION}
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label={t("archive", { title: page.title })}
                onClick={() => setArchiving(page)}
                className={ACTION}
              >
                <Archive className="size-3.5" />
              </button>
            </span>
          </div>
          {kids.length > 0 && expanded && (
            <ul className="ml-6">{rows(page.id, depth + 1, number)}</ul>
          )}
        </li>
      );
    });

  return (
    <nav aria-label={t("label")} className="flex flex-col px-5 pt-6 pb-6">
      <header className="pb-2">
        <div className="flex items-start justify-between gap-3">
          <p className="text-3xl font-semibold tracking-tight">{t("title")}</p>
          <div className="mt-0.5 -mr-1.5 flex gap-1">
            <Link
              href="/notebook/graph"
              aria-label={t("graph")}
              title={t("graph")}
              className={cn(ACTION, "size-8")}
            >
              <Waypoints className="size-4" />
            </Link>
            <Link
              href="/notebook/reading"
              aria-label={t("reading")}
              title={t("reading")}
              className={cn(ACTION, "size-8")}
            >
              <Highlighter className="size-4" />
            </Link>
            <Link
              href="/notebook/archived"
              aria-label={t("archived")}
              title={t("archived")}
              className={cn(ACTION, "size-8")}
            >
              <ArchiveRestore className="size-4" />
            </Link>
          </div>
        </div>
        <p className="mt-3 flex justify-between font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <span>{t("private")}</span>
          <span>{t("count", { count: pages.length })}</span>
        </p>
        <ChamferButton
          type="button"
          onClick={() => onAdd(null)}
          className="mt-3 w-full bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85"
        >
          <Plus className="size-4" />
          {t("add")}
        </ChamferButton>
      </header>
      <PageSearch selected={selected} onSelect={onSelect}>
        <ul aria-label={t("label")}>{rows(null, 0)}</ul>
      </PageSearch>
      <AlertDialog
        open={!!archiving}
        onOpenChange={(o) => !o && setArchiving(undefined)}
      >
        {archiving && (
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("archiveTitle", { title: archiving.title })}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t("archiveBody")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  onArchive(archiving.id);
                  setArchiving(undefined);
                }}
              >
                {t("archiveAction")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </nav>
  );
}
