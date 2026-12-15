"use client";

import { useTranslations } from "next-intl";
import { documentHeadings } from "@/features/documents/document-read";
import { useMyDocument } from "@/features/documents/queries";
import { withLinkTitles } from "@/features/notebook/link-text";
import { useNotebookTree } from "@/features/notebook/queries";
import { cn } from "@/lib/utils";

/** The open page's headings (h1–h3), set like the dossier's memo rows. Reads the saved body, so it follows the autosave. */
export function NotebookOutline({
  id,
  heading = true,
}: {
  id: string;
  heading?: boolean;
}) {
  const t = useTranslations("notebook.outline");
  const { data } = useMyDocument(id);
  const { data: pages } = useNotebookTree();
  const headings = documentHeadings(withLinkTitles(data?.content, pages));
  // Editor headings carry no ids: the nth outline row goes to the nth heading on the page.
  const goTo = (index: number) =>
    document
      .querySelectorAll<HTMLElement>(
        '[data-testid="editor-content"] :is(h1, h2, h3)',
      )
      [index]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <nav aria-label={t("label")} className="px-5 pt-6 pb-6">
      {heading && (
        <p className="mb-3 text-3xl font-semibold tracking-tight">
          {t("title")}
        </p>
      )}
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        {t("count", { count: headings.length })}
      </p>
      {headings.length === 0 ? (
        <p className="mt-6 max-w-60 text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ol className="mt-2 font-mono text-xs uppercase tracking-wider">
          {headings.map((h, i) => (
            <li key={h.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                className={cn(
                  "flex w-full gap-2 border-b-2 border-foreground/20 pt-3 pb-1 text-left text-foreground/75 hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-foreground",
                  h.level === 2 && "pl-4",
                  h.level === 3 && "pl-8",
                )}
              >
                <span className="leading-snug">{h.text}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
