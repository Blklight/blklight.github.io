"use client";

import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CitedDocument } from "@/features/notebook/cited-documents";
import { goToBlock } from "@/features/notebook/go-to-block";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { TypeChip } from "./type-chip";

/** The documents this page cites: the title opens it beside, each passage goes to its block. */
export function NotebookSources({
  documents,
  onOpen,
}: {
  documents: CitedDocument[];
  onOpen: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.sources");
  if (documents.length === 0)
    return (
      <p className="max-w-60 px-5 pt-6 text-sm text-muted-foreground">
        {t("empty")}
      </p>
    );
  return (
    <ul className="flex flex-col px-5 pt-2 pb-6">
      {documents.map(({ documentId, passages }) => {
        const [{ source }] = passages;
        return (
          <li
            key={documentId}
            className="flex flex-col gap-2 border-b-2 border-foreground/20 py-4"
          >
            <div className="flex items-center justify-between gap-2">
              <TypeChip typeName={source.typeName} />
              <span className="font-mono text-xs text-muted-foreground">
                {t("passages", { count: passages.length })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpen(source)}
              className="group flex items-start justify-between gap-2 text-left font-serif text-lg leading-tight hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-foreground"
            >
              {source.title}
              <ArrowUpRight
                aria-hidden
                className="mt-1 size-3.5 shrink-0 opacity-50 group-hover:opacity-100"
              />
            </button>
            <p className="text-sm text-muted-foreground">{source.author}</p>
            <ul className="flex flex-col gap-1">
              {passages.map(({ index, source: { quote } }, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the same passage can be filed twice in one block
                <li key={`${index}-${i}`}>
                  <button
                    type="button"
                    onClick={() => goToBlock(index)}
                    className="w-full rounded-xs bg-foreground/5 px-2 py-1.5 text-left hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-foreground"
                  >
                    <span className="line-clamp-2 font-serif text-base leading-snug">
                      “{quote}”
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
