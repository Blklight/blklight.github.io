"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { ArrowUpRight } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useNotebookTree } from "@/features/notebook/queries";
import { SubpageNode } from "@/features/notebook/subpage-node";
import { childrenOf } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** The child page as a card: title and inner pages from the tree; click opens it. */
function SubpageView({ node, editor }: NodeViewProps) {
  const t = useTranslations("notebook.subpage");
  const format = useFormatter();
  const { data: pages } = useNotebookTree();
  const pageId = node.attrs.pageId as string | null;
  const page = pages?.find((p) => p.id === pageId);
  const inside = page && pages ? childrenOf(pages, page.id).length : 0;

  return (
    <NodeViewWrapper
      data-subpage=""
      contentEditable={false}
      className="not-prose"
    >
      {pages && !page ? (
        <p
          className={cn(
            LABEL,
            "rounded-xs border border-dashed border-foreground/40 px-4 py-3 text-muted-foreground",
          )}
        >
          {t("gone")}
        </p>
      ) : (
        <button
          type="button"
          onClick={() => pageId && editor.storage.subpage.open?.(pageId)}
          className={cn(
            "group flex w-full max-w-md flex-col gap-2 rounded-xs border border-foreground bg-background p-4 text-left font-sans transition-[transform,box-shadow] duration-200 ease-out hover:translate-x-1 hover:-translate-y-1 hover:shadow-[-1px_1px,-2px_2px,-3px_3px,-4px_4px] motion-reduce:transition-none",
          )}
        >
          <span className="flex items-start justify-between gap-3">
            <span className="text-base font-semibold leading-snug">
              {page?.title || t("untitled")}
            </span>
            <ArrowUpRight className="mt-0.5 size-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
          </span>
          <span className={cn(LABEL, "text-muted-foreground")}>
            {inside > 0 && `${t("inside", { count: inside })} · `}
            {page &&
              t("edited", {
                when: format.relativeTime(new Date(page.updatedAt), new Date()),
              })}
          </span>
        </button>
      )}
    </NodeViewWrapper>
  );
}

export const SubpageWithView = SubpageNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(SubpageView);
  },
});
