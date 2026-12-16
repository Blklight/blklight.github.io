"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { useTranslations } from "next-intl";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useMyDocument } from "@/features/documents/queries";
import { plainText, withLinkTitles } from "@/features/notebook/link-text";
import { PageLinkNode } from "@/features/notebook/page-link-node";
import { useNotebookTree } from "@/features/notebook/queries";
import { cn } from "@/lib/utils";

/** How the linked page starts. Mounted only while the card is open, so the page is fetched on demand. */
function PagePreview({ id, title }: { id: string; title: string }) {
  const t = useTranslations("notebook.link");
  const { data: pages } = useNotebookTree();
  const { data, isError } = useMyDocument(id);
  const text = plainText(withLinkTitles(data?.content, pages)).trim();
  return (
    <>
      <p className="font-serif text-xl leading-tight">{title}</p>
      <p className="mt-2 line-clamp-6 whitespace-pre-line font-serif text-base leading-snug text-muted-foreground">
        {isError ? t("previewError") : data ? text || t("blank") : t("loading")}
      </p>
    </>
  );
}

function PageLinkView({ node, editor, selected }: NodeViewProps) {
  const t = useTranslations("notebook.link");
  const { data: pages } = useNotebookTree();
  const pageId = node.attrs.pageId as string | null;
  const page = pages?.find((p) => p.id === pageId);

  if (!page || !pageId)
    return (
      <NodeViewWrapper as="span" data-page-link="" contentEditable={false}>
        <span className="text-muted-foreground line-through decoration-1">
          {pages ? t("gone") : "…"}
        </span>
      </NodeViewWrapper>
    );
  const title = page.title || t("untitled");
  return (
    <NodeViewWrapper as="span" data-page-link="" contentEditable={false}>
      <HoverCard>
        <HoverCardTrigger
          href={`/notebook/${pageId}`}
          draggable={false}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            editor.storage.pageLink.open?.(pageId);
          }}
          className={cn(
            "rounded-xs border-b-2 border-foreground/40 bg-foreground/5 px-1 font-medium no-underline transition-colors hover:border-foreground hover:bg-foreground/10",
            selected && "outline-2 outline-foreground",
          )}
        >
          {title}
        </HoverCardTrigger>
        <HoverCardContent
          align="start"
          className="background-texture w-80 max-w-[90vw] rounded-xs border border-foreground bg-light text-foreground shadow-[4px_4px_0_0_var(--foreground)] ring-0 dark:bg-dark book:bg-sepia"
        >
          <PagePreview id={pageId} title={title} />
        </HoverCardContent>
      </HoverCard>
    </NodeViewWrapper>
  );
}

export const PageLinkWithView = PageLinkNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(PageLinkView, { as: "span" });
  },
});
