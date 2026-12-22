"use client";

import type { JSONContent } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useMyDocument } from "@/features/documents/queries";
import { citedDocuments } from "@/features/notebook/cited-documents";
import { goToBlock } from "@/features/notebook/go-to-block";
import { plainText, withLinkTitles } from "@/features/notebook/link-text";
import { useBacklinks, useNotebookTree } from "@/features/notebook/queries";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { cn } from "@/lib/utils";
import { NOTE_PAPER, type NotePaperColor } from "./filed";
import { NotebookLinks } from "./notebook-links";
import { NotebookOutline } from "./notebook-outline";
import { NotebookSources } from "./notebook-sources";
import { sourcePaper } from "./source-paper";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const TILT = [
  "-rotate-1",
  "rotate-[0.6deg]",
  "-rotate-[0.4deg]",
  "rotate-1",
  "-rotate-[0.8deg]",
];

type Postit = {
  index: number;
  color: NotePaperColor;
  label: string;
  title?: string;
  text: string;
};

/** The page's notes and sources, read from the saved body, with their place among the page's blocks. */
function postits(content: unknown, noteLabel: string): Postit[] {
  const blocks = ((content as JSONContent | null)?.content ??
    []) as JSONContent[];
  return blocks.flatMap((node, index): Postit[] => {
    const a = node.attrs ?? {};
    if (node.type === "note")
      return [
        {
          index,
          color: (a.color as NotePaperColor) ?? "amarelo",
          label: (a.title as string) || noteLabel,
          text: plainText(node),
        },
      ];
    if (node.type === "source")
      return [
        {
          index,
          color: sourcePaper(a.typeName as string),
          label: a.author as string,
          title: a.title as string,
          text: a.quote as string,
        },
      ];
    return [];
  });
}

/** Right drawer, set like the dossier's memo: the page's post-its first, then its outline. */
export function NotebookContext({
  id,
  onOpenSource,
}: {
  id: string;
  onOpenSource: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.context");
  const tn = useTranslations("notebook.note");
  const { data } = useMyDocument(id);
  const { data: pages } = useNotebookTree();
  const { data: links } = useBacklinks(id);
  const items = postits(
    withLinkTitles(data?.content, pages),
    tn("placeholder"),
  );
  const cited = citedDocuments(data?.content);
  const counts = {
    notes: items.length,
    links: links?.length,
    sources: cited.length,
    outline: undefined,
  };
  const [tab, setTab] = useState<keyof typeof counts>("notes");

  return (
    <div className="flex flex-col">
      <div
        role="tablist"
        aria-label={t("label")}
        className="flex flex-wrap gap-x-3 gap-y-2 px-5 pt-6"
      >
        {(["notes", "links", "sources", "outline"] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`nb-context-${key}`}
            aria-selected={tab === key}
            aria-controls="nb-context-panel"
            onClick={() => setTab(key)}
            className={cn(
              "flex items-baseline gap-1 border-b-2 pt-0.5 pb-1 font-mono text-xs uppercase tracking-wider",
              tab === key
                ? "border-foreground font-bold"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t(key)}
            {key !== "outline" && (
              <span className="tabular-nums opacity-60">{counts[key]}</span>
            )}
          </button>
        ))}
      </div>
      <div
        id="nb-context-panel"
        role="tabpanel"
        aria-labelledby={`nb-context-${tab}`}
      >
        {tab === "outline" ? (
          <NotebookOutline id={id} heading={false} />
        ) : tab === "links" ? (
          <NotebookLinks id={id} />
        ) : tab === "sources" ? (
          <NotebookSources documents={cited} onOpen={onOpenSource} />
        ) : items.length === 0 ? (
          <p className="max-w-60 px-5 pt-6 text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <div className="flex flex-col gap-4 p-4">
            {items.map((it, i) => (
              <button
                key={it.index}
                type="button"
                onClick={() => goToBlock(it.index)}
                className={cn(
                  NOTE_PAPER[it.color]?.body ?? NOTE_PAPER.amarelo.body,
                  TILT[i % TILT.length],
                  "background-texture flex flex-col gap-1.5 p-4 pt-3 text-left text-dark shadow-[2px_4px_10px_rgb(0_0_0/0.18)] transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:rotate-0 focus-visible:outline-2 focus-visible:outline-foreground motion-reduce:transition-none",
                )}
              >
                <span className={cn(LABEL, "font-bold text-dark/75")}>
                  {it.label}
                </span>
                {it.title && (
                  <span className="text-sm font-semibold leading-snug">
                    {it.title}
                  </span>
                )}
                <span className="line-clamp-5 whitespace-pre-line font-serif text-base leading-snug">
                  {it.text}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
