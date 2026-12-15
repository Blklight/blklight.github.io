"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { titleIn } from "@/features/notebook/link-text";
import { useBacklinks, useNotebookTree } from "@/features/notebook/queries";
import { cn } from "@/lib/utils";

/** "Linked here": the pages that link to the open one, with the paragraphs where they do. */
export function NotebookLinks({ id }: { id: string }) {
  const t = useTranslations("notebook.link");
  const { data: pages } = useNotebookTree();
  const { data: links, isError, refetch } = useBacklinks(id);
  const note = "max-w-60 px-5 pt-6 text-sm text-muted-foreground";

  if (isError)
    return (
      <button
        type="button"
        onClick={() => refetch()}
        className={cn(note, "text-left underline underline-offset-4")}
      >
        {t("linksError")}
      </button>
    );
  if (!links) return <p className={note}>{t("loading")}</p>;
  if (links.length === 0) return <p className={note}>{t("noLinks")}</p>;
  return (
    <ul className="flex flex-col px-5 pt-2 pb-6">
      {links.map((link) => (
        <li key={link.id}>
          <Link
            href={`/notebook/${link.id}`}
            className="group flex flex-col gap-1.5 border-b-2 border-foreground/20 py-3 hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-foreground"
          >
            <span className="flex items-start justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider">
              {titleIn(pages, link.id) || t("untitled")}
              <ArrowUpRight className="size-3.5 shrink-0 opacity-50 group-hover:opacity-100" />
            </span>
            {link.excerpts.map((excerpt, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: excerpts have no id and never reorder
                key={i}
                className="line-clamp-4 font-serif text-base leading-snug text-muted-foreground"
              >
                {excerpt.map((piece, j) =>
                  "text" in piece ? (
                    piece.text
                  ) : (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: same
                      key={j}
                      className={cn(
                        "text-foreground",
                        piece.pageId === id && "bg-foreground/10 px-0.5",
                      )}
                    >
                      {titleIn(pages, piece.pageId) || t("gone")}
                    </span>
                  ),
                )}
              </span>
            ))}
          </Link>
        </li>
      ))}
    </ul>
  );
}
