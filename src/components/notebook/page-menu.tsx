"use client";

import {
  Archive,
  ArrowDown,
  ArrowUp,
  IndentDecrease,
  IndentIncrease,
  MoreHorizontal,
  PencilLine,
  Plus,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { childrenOf, type Drop } from "@/features/notebook/tree-model";
import type { NotebookPage } from "@/features/notebook/types";

/** What a mouse does on a tree row by hover, double click and drag, as a menu for touch screens. */
export function PageMenu({
  page,
  pages,
  onAdd,
  onRename,
  onMove,
  onArchive,
}: {
  page: NotebookPage;
  pages: NotebookPage[];
  onAdd: () => void;
  onRename: () => void;
  onMove: (targetId: string, drop: Drop) => void;
  onArchive: () => void;
}) {
  const t = useTranslations("notebook.tree");
  const siblings = childrenOf(pages, page.parentId);
  const at = siblings.findIndex((p) => p.id === page.id);
  const above = siblings[at - 1];
  const below = siblings[at + 1];
  const parent = pages.find((p) => p.id === page.parentId);
  const name = (p: NotebookPage) => p.title || t("untitled");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("menu", { title: name(page) })}
        className="-my-2 -mr-1 hidden size-10 shrink-0 place-items-center rounded-xs focus-visible:outline-2 focus-visible:outline-foreground data-popup-open:bg-foreground/10 pointer-coarse:grid"
      >
        <MoreHorizontal aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 rounded-xs font-mono text-xs **:data-[slot=dropdown-menu-item]:min-h-10"
      >
        <DropdownMenuItem onClick={onAdd}>
          <Plus /> {t("addChild")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRename}>
          <PencilLine /> {t("rename")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={!above}
          onClick={() => above && onMove(above.id, "before")}
        >
          <ArrowUp /> {t("moveUp")}
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!below}
          onClick={() => below && onMove(below.id, "after")}
        >
          <ArrowDown /> {t("moveDown")}
        </DropdownMenuItem>
        {above && (
          <DropdownMenuItem onClick={() => onMove(above.id, "inside")}>
            <IndentIncrease />
            <span className="min-w-0 truncate">
              {t("moveInside", { title: name(above) })}
            </span>
          </DropdownMenuItem>
        )}
        {parent && (
          <DropdownMenuItem onClick={() => onMove(parent.id, "after")}>
            <IndentDecrease />
            <span className="min-w-0 truncate">
              {t("moveOut", { title: name(parent) })}
            </span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onArchive}>
          <Archive /> {t("archiveAction")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
