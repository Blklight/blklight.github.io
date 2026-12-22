"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { Navbar } from "@/components/navbar";
import { layoutGraph, linkedPairs } from "@/features/notebook/graph-layout";
import { useNotebookTree, usePageLinks } from "@/features/notebook/queries";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const MAX_TITLE = 20;
const AREA_PER_PAGE = 14000;
const MIN_HEIGHT = 520;

const short = (title: string) =>
  title.length > MAX_TITLE
    ? `${title.slice(0, MAX_TITLE - 1).trimEnd()}…`
    : title;

/** The notebook's pages as dots joined by their `[[links]]`; a dot grows with its links and opens its page. */
export function NotebookGraph() {
  const t = useTranslations("notebook.graph");
  const tree = useNotebookTree();
  const links = usePageLinks();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const pages = tree.data;

  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const graph = useMemo(() => {
    if (!pages || !links.data || !width) return null;
    // Only ids go in, in a fixed order: moving a page in the tree keeps the drawing.
    const ids = pages.map((p) => p.id).sort();
    const pairs = linkedPairs(ids, links.data);
    const height = Math.round(
      Math.max(MIN_HEIGHT, (ids.length * AREA_PER_PAGE) / width),
    );
    const near = new Map(ids.map((id) => [id, new Set<string>()]));
    for (const { from, to } of pairs) {
      near.get(from)?.add(to);
      near.get(to)?.add(from);
    }
    return { pairs, height, near, at: layoutGraph(ids, pairs, width, height) };
  }, [pages, links.data, width]);

  const failed = tree.isError || links.isError;
  const faded = (id: string) =>
    !!active && active !== id && !graph?.near.get(active)?.has(id);

  return (
    <>
      <Navbar />
      <main className="w-full px-4 py-6 md:px-16">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-4">
          <div>
            <Link
              href="/notebook"
              className={cn(
                LABEL,
                "touch-target inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
              )}
            >
              <ArrowLeft className="size-3.5" />
              {t("back")}
            </Link>
            <h1 className="mt-2 font-serif text-4xl leading-none">
              {t("title")}
            </h1>
          </div>
          {graph && (
            <p className={cn(LABEL, "text-muted-foreground")}>
              {t("count", {
                pages: graph.at.size,
                links: graph.pairs.length,
              })}
            </p>
          )}
        </header>
        <div className="background-texture rounded-xs border border-foreground bg-light dark:bg-dark book:bg-sepia">
          <div ref={measure} className="min-h-[520px]">
            {failed ? (
              <button
                type="button"
                onClick={() => {
                  void tree.refetch();
                  void links.refetch();
                }}
                className={cn(LABEL, "m-6 underline underline-offset-4")}
              >
                {t("error")}
              </button>
            ) : !graph || !pages ? (
              <p className={cn(LABEL, "p-6 text-muted-foreground")}>
                {t("loading")}
              </p>
            ) : (
              <>
                {graph.pairs.length === 0 && (
                  <p className="max-w-md p-6 text-sm text-muted-foreground">
                    {t("empty")}
                  </p>
                )}
                <svg
                  width={width}
                  height={graph.height}
                  className="block"
                  aria-label={t("title")}
                >
                  {graph.pairs.map(({ from, to }) => {
                    const a = graph.at.get(from);
                    const b = graph.at.get(to);
                    const lit = active === from || active === to;
                    return (
                      <line
                        key={`${from}-${to}`}
                        x1={a?.x}
                        y1={a?.y}
                        x2={b?.x}
                        y2={b?.y}
                        className={cn(
                          "stroke-foreground stroke-2 transition-opacity duration-150 motion-reduce:transition-none",
                          lit
                            ? "opacity-100"
                            : active
                              ? "opacity-10"
                              : "opacity-30",
                        )}
                      />
                    );
                  })}
                  {pages.map((page) => {
                    const at = graph.at.get(page.id);
                    const count = graph.near.get(page.id)?.size ?? 0;
                    const r = 6 + 2.5 * Math.sqrt(count);
                    const title = page.title || t("untitled");
                    return (
                      <Link
                        key={page.id}
                        href={`/notebook/${page.id}`}
                        aria-label={t("page", { title, count })}
                        onPointerEnter={() => setActive(page.id)}
                        onPointerLeave={() => setActive(null)}
                        onFocus={() => setActive(page.id)}
                        onBlur={() => setActive(null)}
                        className={cn(
                          "group outline-none transition-opacity duration-150 motion-reduce:transition-none",
                          faded(page.id) && "opacity-25",
                        )}
                      >
                        <title>{title}</title>
                        <g transform={`translate(${at?.x} ${at?.y})`}>
                          <circle
                            r={Math.max(22, r)}
                            className="fill-transparent"
                          />
                          <circle
                            r={r + 4}
                            className="fill-none stroke-foreground stroke-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                          />
                          <circle
                            r={r}
                            className={cn(
                              "stroke-2",
                              count
                                ? "fill-foreground stroke-background"
                                : "fill-background stroke-foreground",
                            )}
                          />
                          <text
                            y={r + 18}
                            textAnchor="middle"
                            className="fill-foreground stroke-background font-sans text-[13px] [paint-order:stroke] [stroke-linejoin:round] [stroke-width:4px]"
                          >
                            {active === page.id ? title : short(title)}
                          </text>
                        </g>
                      </Link>
                    );
                  })}
                </svg>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
