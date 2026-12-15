"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { type SourceAttrs, SourceNode } from "@/features/notebook/source-node";
import { Filed } from "./filed";
import { sourcePaper } from "./source-paper";
import { TypeChip } from "./type-chip";

/** A filed passage: the tab names the document in its type's ink, the quote inside, the author and "Abrir no trecho" on the bottom edge. */
function SourceView({ node, editor }: NodeViewProps) {
  const t = useTranslations("notebook.source");
  const source = node.attrs as SourceAttrs;

  return (
    <NodeViewWrapper
      data-source=""
      contentEditable={false}
      className="not-prose"
    >
      <Filed
        color={sourcePaper(source.typeName)}
        tab={
          <>
            <TypeChip typeName={source.typeName} />
            <span className="truncate font-bold normal-case tracking-normal">
              {source.title}
            </span>
          </>
        }
        footer={
          <>
            <span className="truncate normal-case tracking-normal">
              {source.author}
            </span>
            <button
              type="button"
              onClick={() => editor.storage.source.open?.(source)}
              className="inline-flex shrink-0 items-center gap-1 rounded-xs px-1.5 py-0.5 font-bold hover:bg-dark/10 focus-visible:outline-2 focus-visible:outline-dark"
            >
              {t("open")}
              <ArrowUpRight aria-hidden className="size-3" />
            </button>
          </>
        }
      >
        <p className="font-serif text-lg leading-relaxed">“{source.quote}”</p>
      </Filed>
    </NodeViewWrapper>
  );
}

export const SourceWithView = SourceNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(SourceView);
  },
});
