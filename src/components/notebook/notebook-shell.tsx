"use client";

import { ListTree, PanelLeft, Plus } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/navbar";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { useOpenTabs } from "@/features/notebook/open-tabs";
import {
  useArchivePage,
  useCreatePage,
  useMovePage,
  useNotebookTree,
  useRenamePage,
} from "@/features/notebook/queries";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { childrenOf, isDescendant } from "@/features/notebook/tree-model";
import type { NotebookPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";
import { DocTabs } from "./doc-tabs";
import { EdgeDrawer } from "./edge-drawer";
import { NotebookContext } from "./notebook-context";
import { NotebookPaper } from "./notebook-paper";
import { NotebookTree } from "./notebook-tree";
import { SideReader } from "./side-reader";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** Where the navbar ends on screen (0 once it scrolls away): the side columns start there. */
function useChromeTop() {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setTop(Math.max(0, ref.current?.getBoundingClientRect().bottom ?? 0)),
      );
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return { ref, top };
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="background-texture mx-auto flex min-h-[60svh] max-w-[56rem] flex-col items-start justify-center gap-4 border border-dashed border-foreground/40 bg-light px-8 dark:bg-dark book:bg-sepia md:px-12">
      {children}
    </div>
  );
}

/**
 * The notebook: the open page on its paper, its open siblings as tabs, and two side columns that open only
 * from their edge tabs (pages on the left, the page's outline on the right).
 */
export function NotebookShell() {
  const { id } = useParams<{ id?: string }>();
  const t = useTranslations("notebook");
  const router = useRouter();
  const chrome = useChromeTop();
  const tree = useNotebookTree();
  const pages = tree.data;
  const { open, openTab, closeTab } = useOpenTabs();
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [reading, setReading] = useState<SourceAttrs | null>(null);
  const create = useCreatePage();
  const move = useMovePage();
  const rename = useRenamePage();
  const archive = useArchivePage();
  const page = pages?.find((p) => p.id === id);

  useEffect(() => {
    if (page) openTab(page.id);
  }, [page, openTab]);

  // /notebook alone reopens the last open tab, else the first page.
  useEffect(() => {
    if (id || !pages?.length) return;
    const last = [...open].reverse().find((o) => pages.some((p) => p.id === o));
    router.replace(
      `/notebook/${last ?? childrenOf(pages, null)[0]?.id ?? pages[0].id}`,
    );
  }, [id, pages, open, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setLeftOpen(false);
      setRightOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const docs = (pages ?? [])
    .filter((p) => open.includes(p.id))
    .sort((a, b) => open.indexOf(a.id) - open.indexOf(b.id));
  const go = (pageId: string) => router.push(`/notebook/${pageId}`);
  const select = (pageId: string) => {
    go(pageId);
    if (window.matchMedia("(max-width: 63.99rem)").matches) setLeftOpen(false);
  };
  const close = (pageId: string) => {
    closeTab(pageId);
    if (pageId !== id) return;
    const i = docs.findIndex((d) => d.id === pageId);
    const next = docs[i - 1] ?? docs[i + 1];
    router.push(next ? `/notebook/${next.id}` : "/notebook");
  };
  const add = (parentId: string | null) =>
    create.mutate(
      { title: t("untitled"), parentId },
      { onSuccess: (created) => go(created.id) },
    );
  const remove = (pageId: string) => {
    const gone = (p: NotebookPage) =>
      p.id === pageId || isDescendant(pages ?? [], p.id, pageId);
    const leaving = (pages ?? []).filter(gone);
    for (const p of leaving) closeTab(p.id);
    archive.mutate(pageId);
    if (page && gone(page)) router.push("/notebook");
  };

  let body: React.ReactNode;
  if (tree.isPending || (!id && pages?.length))
    body = (
      <output
        aria-label={t("loading")}
        className="block mx-auto size-6 animate-spin border-2 border-foreground border-t-transparent"
      />
    );
  else if (tree.isError)
    body = (
      <Centered>
        <p className={cn(LABEL, "text-muted-foreground")}>{t("loadError")}</p>
        <button
          type="button"
          onClick={() => tree.refetch()}
          className={cn(
            LABEL,
            "border border-foreground/30 px-3 py-1.5 hover:border-foreground",
          )}
        >
          {t("retry")}
        </button>
      </Centered>
    );
  else if (!pages?.length)
    body = (
      <Centered>
        <h1 className="font-serif text-3xl">{t("empty.title")}</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("empty.body")}
        </p>
        <ChamferButton
          type="button"
          disabled={create.isPending}
          onClick={() => add(null)}
          className="bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85"
        >
          <Plus className="size-4" />
          {t("empty.action")}
        </ChamferButton>
      </Centered>
    );
  else if (!page)
    body = (
      <Centered>
        <h1 className="font-serif text-3xl">{t("missing.title")}</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {t("missing.body")}
        </p>
        <button
          type="button"
          onClick={() => router.push("/notebook")}
          className={cn(
            LABEL,
            "border border-foreground px-3 py-1.5 hover:bg-foreground hover:text-background",
          )}
        >
          {t("missing.action")}
        </button>
      </Centered>
    );
  else
    body = (
      <article className="mx-auto w-full max-w-[56rem]">
        <DocTabs docs={docs} current={page.id} onOpen={go} onClose={close} />
        <NotebookPaper
          key={page.id}
          id={page.id}
          onRename={(title) => rename.mutate({ id: page.id, title })}
          onOpenSource={setReading}
        />
      </article>
    );

  return (
    <div style={{ "--notebook-top": `${chrome.top}px` } as CSSProperties}>
      <div ref={chrome.ref}>
        <Navbar />
      </div>
      <main
        className={cn(
          "min-h-[calc(100dvh-4.125rem)] w-full px-4 py-6 md:px-16",
          reading &&
            page && // 51rem: the reading page's 48rem paper, plus the desk around it.
            "lg:grid lg:grid-cols-[minmax(0,1fr)_min(51rem,50%)] lg:items-start lg:gap-6",
        )}
      >
        {body}
        {reading && page && (
          <div className="fixed inset-x-0 top-(--notebook-top,0px) bottom-0 z-[60] bg-background p-3 lg:sticky lg:inset-auto lg:top-6 lg:z-auto lg:h-[calc(100svh-3rem)] lg:bg-transparent lg:p-0">
            <SideReader
              key={`${reading.documentId}:${reading.quote}`}
              source={reading}
              onClose={() => setReading(null)}
            />
          </div>
        )}
      </main>
      {pages && pages.length > 0 && (
        <EdgeDrawer
          side="left"
          label={t("drawers.pages")}
          icon={<PanelLeft />}
          open={leftOpen}
          onToggle={() => setLeftOpen((o) => !o)}
        >
          <NotebookTree
            pages={pages}
            selected={page?.id}
            onSelect={select}
            onMove={(pageId, targetId, drop) =>
              move.mutate({ id: pageId, targetId, drop })
            }
            onRename={(pageId, title) => rename.mutate({ id: pageId, title })}
            onAdd={add}
            onArchive={remove}
          />
        </EdgeDrawer>
      )}
      {page && (
        <EdgeDrawer
          side="right"
          label={t("drawers.outline")}
          icon={<ListTree />}
          open={rightOpen}
          onToggle={() => setRightOpen((o) => !o)}
        >
          <NotebookContext
            id={page.id}
            onOpenSource={(source) => {
              // The drawer would cover the column the document opens in.
              setRightOpen(false);
              setReading(source);
            }}
          />
        </EdgeDrawer>
      )}
    </div>
  );
}
