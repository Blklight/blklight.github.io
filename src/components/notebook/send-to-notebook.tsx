"use client";

import { NotebookPen, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useAddSource,
  useCreatePage,
  useNotebookTree,
} from "@/features/notebook/queries";
import { childrenOf } from "@/features/notebook/tree-model";
import type { NotebookPage } from "@/features/notebook/types";
import { quoteFromRange } from "@/features/notes/anchor";
import type { TextQuote } from "@/features/notes/types";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-[0.68rem] uppercase tracking-widest";
const MAX_QUOTE = 2000;

/** Pages in tree order, with their depth. */
export function flatten(
  pages: NotebookPage[],
  parentId: string | null = null,
  depth = 0,
): { page: NotebookPage; depth: number }[] {
  return childrenOf(pages, parentId).flatMap((page) => [
    { page, depth },
    ...flatten(pages, page.id, depth + 1),
  ]);
}

/**
 * Select a passage of the document and file it in the notebook: a button under the selection, then the
 * reader's pages to choose from (or a new page named after the document). The page gets a source block.
 */
export function SendToNotebook({
  root,
  username,
  slug,
  title,
}: {
  root: HTMLElement | null;
  username: string;
  slug: string;
  title: string;
}) {
  const t = useTranslations("notebook.send");
  const router = useRouter();
  const [at, setAt] = useState<{
    x: number;
    top: number;
    bottom: number;
    quote: TextQuote;
  }>();
  const [picking, setPicking] = useState(false);
  const tree = useNotebookTree(picking);
  const add = useAddSource();
  const create = useCreatePage();

  useEffect(() => {
    if (!root) return;
    const onChange = () => {
      const sel = document.getSelection();
      const range =
        sel && !sel.isCollapsed && root.contains(sel.anchorNode)
          ? sel.getRangeAt(0)
          : null;
      const quote = range ? quoteFromRange(root, range) : null;
      if (!range || !quote) {
        setAt(undefined);
        setPicking(false);
        return;
      }
      const rect = range.getBoundingClientRect();
      setAt({
        x: rect.left + rect.width / 2,
        top: rect.top,
        bottom: rect.bottom,
        quote,
      });
    };
    const hide = () => {
      setAt(undefined);
      setPicking(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("selectionchange", onChange);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("selectionchange", onChange);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("keydown", onKey);
    };
  }, [root]);

  if (!at) return null;
  const tooLong = at.quote.exact.length > MAX_QUOTE;

  const send = async (page: { id: string; title: string }) => {
    try {
      await add.mutateAsync({
        pageId: page.id,
        username,
        slug,
        quote: at.quote,
      });
      toast.success(t("sent", { page: page.title }), {
        action: {
          label: t("open"),
          onClick: () => router.push(`/notebook/${page.id}`),
        },
      });
      document.getSelection()?.removeAllRanges();
    } catch {
      toast.error(t("error"));
    }
  };
  const sendToNew = async () => {
    try {
      await send(await create.mutateAsync({ title, parentId: null }));
    } catch {
      toast.error(t("error"));
    }
  };
  const busy = add.isPending || create.isPending;
  const keep = (e: React.MouseEvent) => e.preventDefault();
  // Near the bottom of the screen the page list opens above the selection.
  const above = at.bottom + 340 > window.innerHeight;

  return (
    <div
      className={cn(
        "fixed z-50 w-max max-w-[min(20rem,calc(100vw-1rem))] -translate-x-1/2 border border-foreground bg-background shadow-lg",
        above ? "-translate-y-[calc(100%+0.5rem)]" : "translate-y-2",
      )}
      style={{
        left: Math.min(Math.max(at.x, 168), window.innerWidth - 168),
        top: above ? at.top : at.bottom,
      }}
    >
      {!picking ? (
        <button
          type="button"
          onMouseDown={keep}
          onClick={() => setPicking(true)}
          disabled={tooLong}
          title={tooLong ? t("tooLong") : undefined}
          className={cn(
            LABEL,
            "flex items-center gap-1.5 px-3 py-1.5 hover:bg-foreground/10 disabled:opacity-50",
          )}
        >
          <NotebookPen aria-hidden className="size-3.5" />
          {t("action")}
        </button>
      ) : (
        <div
          role="menu"
          aria-label={t("choose")}
          className="flex flex-col py-1"
        >
          <p className={cn(LABEL, "px-3 pt-1 pb-1.5 text-muted-foreground")}>
            {t("choose")}
          </p>
          {tree.isPending ? (
            <output
              aria-label={t("loading")}
              className="mx-3 my-2 block size-4 animate-spin border-2 border-foreground border-t-transparent"
            />
          ) : (
            <div className="max-h-64 overflow-y-auto">
              {flatten(tree.data ?? []).map(({ page, depth }) => (
                <button
                  key={page.id}
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  onMouseDown={keep}
                  onClick={() => send(page)}
                  style={{ paddingLeft: `${0.75 + depth}rem` }}
                  className="block w-full truncate py-1.5 pr-3 text-left text-sm hover:bg-foreground/10 disabled:opacity-50"
                >
                  {page.title}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onMouseDown={keep}
            onClick={sendToNew}
            className={cn(
              LABEL,
              "mt-1 flex items-center gap-1.5 border-t border-foreground/15 px-3 pt-2 pb-1.5 hover:bg-foreground/10 disabled:opacity-50",
            )}
          >
            <Plus aria-hidden className="size-3.5" />
            {t("newPage")}
          </button>
        </div>
      )}
    </div>
  );
}
