"use client";

import { keepPreviousData } from "@tanstack/react-query";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Clock, Newspaper } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EditorArea } from "@/components/escrever/editor/editor-area";
import { NOTEBOOK_INSERT_GROUPS } from "@/components/escrever/editor-blocks";
import { LinkModal } from "@/components/escrever/modals";
import { useDocumentTiptap } from "@/components/escrever/use-document-tiptap";
import { useCreateDocument, useMyDocument } from "@/features/documents/queries";
import { cellKind, NotebookCells } from "@/features/notebook/cells";
import { useCreatePage, useNotebookTree } from "@/features/notebook/queries";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { toArticle } from "@/features/notebook/to-article";
import { useBodySave } from "@/features/notebook/use-body-save";
import { useNotebookFont } from "@/features/notebook/use-notebook-font";
import { cn } from "@/lib/utils";
import type { MyDocumentDetail } from "@/types/api.types";
import { CellLayer } from "./cell-layer";
import { FontMenu } from "./font-menu";
import { NoteWithView } from "./note-view";
import { PageLinkMenu, PageLinkSuggestion } from "./page-link-menu";
import { PageLinkWithView } from "./page-link-view";
import { SourceWithView } from "./source-view";
import { SubpageWithView } from "./subpage-view";

const NOTEBOOK_EXTENSIONS = [
  SubpageWithView,
  NoteWithView,
  SourceWithView,
  PageLinkWithView,
  PageLinkSuggestion,
  NotebookCells,
];
const isCell = (node: PMNode) => !!cellKind(node);

const LABEL = "font-mono text-xs uppercase tracking-widest";
// The text of a page fades in on the still paper. Opacity only: the cells measure their place as they mount.
const ARRIVE =
  "animate-in fade-in duration-250 ease-linear motion-reduce:animate-none";
const CHIP = cn(
  LABEL,
  "inline-flex items-center gap-1.5 rounded-xs border border-foreground/20 bg-background/80 px-2 py-1 hover:border-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:opacity-50",
);

function PageBody({
  doc,
  onRename,
  onOpenSource,
}: {
  doc: MyDocumentDetail;
  onRename: (id: string, title: string) => void;
  onOpenSource: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.page");
  const format = useFormatter();
  const { font } = useNotebookFont();
  const [title, setTitle] = useState(doc.title);
  const [linkOpen, setLinkOpen] = useState(false);
  const { state, savedAt, queue, flush, receive } = useBodySave(doc);
  const editor = useDocumentTiptap({
    content: doc.content,
    placeholder: t("placeholder"),
    onUpdate: queue,
    className: "focus:outline-none min-h-[40vh] text-foreground",
    variant: "notebook",
    extensions: NOTEBOOK_EXTENSIONS,
  });
  useEffect(() => {
    if (editor) receive(editor, doc);
  }, [editor, doc, receive]);
  const router = useRouter();
  const createPage = useCreatePage();
  const untitled = t("untitled");
  const createError = t("createError");

  // The "Página" block and Enter on a subpage reach the app through the node's storage.
  useEffect(() => {
    if (!editor) return;
    editor.storage.subpage.create = async () => {
      try {
        const page = await createPage.mutateAsync({
          title: untitled,
          parentId: doc.id,
        });
        return page.id;
      } catch {
        toast.error(createError);
        return undefined;
      }
    };
    editor.storage.subpage.open = (pageId) =>
      router.push(`/notebook/${pageId}`);
    editor.storage.source.open = onOpenSource;
  }, [
    editor,
    createPage.mutateAsync,
    untitled,
    createError,
    doc.id,
    router,
    onOpenSource,
  ]);

  // So does `[[`: it reads the tree, and a new name becomes a page beside this one.
  const { data: pages } = useNotebookTree();
  useEffect(() => {
    if (!editor || !pages) return;
    const { pageLink } = editor.storage;
    pageLink.currentId = doc.id;
    pageLink.pages = pages;
    pageLink.open = (pageId) => router.push(`/notebook/${pageId}`);
    pageLink.create = async (name) => {
      const parentId = pages.find((p) => p.id === doc.id)?.parentId ?? null;
      try {
        return (await createPage.mutateAsync({ title: name, parentId })).id;
      } catch (error) {
        toast.error(createError);
        throw error;
      }
    };
  }, [editor, pages, createPage.mutateAsync, createError, doc.id, router]);

  const commitTitle = () => {
    const next = title.trim();
    if (next && next !== doc.title) onRename(doc.id, next);
    else setTitle(doc.title);
  };

  const createArticle = useCreateDocument();
  const turnIntoArticle = async () => {
    if (!editor) return;
    try {
      const article = await createArticle.mutateAsync({
        type: "article",
        title: title.trim() || untitled,
        content: toArticle(editor.getJSON(), pages ?? [], t("output")),
      });
      router.push(`/edit/${article.id}`);
    } catch {
      toast.error(t("articleError"));
    }
  };

  const stamp =
    state === "saving"
      ? t("saving")
      : state === "error"
        ? t("saveError")
        : t("edited", { when: format.relativeTime(savedAt, new Date()) });
  const status = (
    <span
      className={cn(
        LABEL,
        "flex items-center gap-1.5",
        state === "error" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      <Clock className="size-3" />
      {state === "error" ? (
        <button
          type="button"
          onClick={() => void flush()}
          className="underline underline-offset-4"
        >
          {stamp} · {t("retry")}
        </button>
      ) : (
        stamp
      )}
    </span>
  );

  const articleButton = (
    <button
      type="button"
      disabled={!editor || createArticle.isPending}
      title={t("articleHint")}
      onClick={() => void turnIntoArticle()}
      className={CHIP}
    >
      <Newspaper aria-hidden className="size-3" />
      {t("article")}
    </button>
  );

  return (
    <>
      <div className="absolute top-4 right-4 hidden gap-2 md:flex">
        <FontMenu className={CHIP} />
        {articleButton}
        <span className="rounded-xs border border-foreground/20 bg-background/80 px-2 py-1 backdrop-blur-sm">
          {status}
        </span>
      </div>
      <h1 className={cn("md:pt-6", ARRIVE)}>
        <textarea
          data-doc-title
          rows={1}
          value={title}
          onChange={(e) => setTitle(e.target.value.replace(/\s*\n\s*/g, " "))}
          onBlur={commitTitle}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (!editor) return;
              // TipTap's focus waits a frame; focus now so the next key lands in the text.
              editor.commands.setTextSelection(1);
              editor.view.focus();
            }
          }}
          aria-label={t("titleLabel")}
          placeholder={t("untitled")}
          maxLength={200}
          className={cn(
            // An input's text is cut at its line box: room for the descenders of every face.
            "field-sizing-content block w-full resize-none overflow-hidden bg-transparent text-4xl leading-[1.25] outline-none placeholder:text-muted-foreground/60 md:text-5xl md:leading-[1.25]",
            font.family,
          )}
        />
      </h1>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 md:hidden">
        <p aria-live="polite">{status}</p>
        <div className="flex flex-wrap gap-2">
          <FontMenu className={CHIP} />
          {articleButton}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {state === "saved" ? "" : stamp}
      </p>
      <div className={cn("mt-4", font.family, ARRIVE)}>
        {editor && (
          <EditorArea
            editor={editor}
            isDesignMode={false}
            isContract={false}
            typography={font.id}
            paperColors={null}
            contractParties={[]}
            onShowLinkModal={() => setLinkOpen(true)}
            handleSkip={isCell}
            insertGroups={NOTEBOOK_INSERT_GROUPS}
          >
            <CellLayer editor={editor} />
            <PageLinkMenu />
          </EditorArea>
        )}
      </div>
      {editor && (
        <LinkModal
          isOpen={linkOpen}
          onClose={() => setLinkOpen(false)}
          onSubmit={(url) => {
            editor
              .chain()
              .focus()
              .extendMarkRange("link")
              .setLink({ href: url })
              .run();
            setLinkOpen(false);
          }}
          initialUrl={editor.getAttributes("link").href || ""}
        />
      )}
    </>
  );
}

/** The page on the notebook paper: its title, the shared writing editor, and a saved stamp. Pages are never published. */
export function NotebookPaper({
  id,
  onRename,
  onOpenSource,
}: {
  id: string;
  onRename: (id: string, title: string) => void;
  /** "Abrir no trecho" on a source block. */
  onOpenSource: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.page");
  const { data, isPending, isError, refetch } = useMyDocument(
    id,
    "always",
    // The page being left stays on the paper until the next one is here.
    keepPreviousData,
  );
  const shownId = data?.id;
  const lastShown = useRef(shownId);
  // The paper stays in place between pages, so its scroll would too.
  useLayoutEffect(() => {
    if (lastShown.current && shownId && lastShown.current !== shownId)
      window.scrollTo({ top: 0, behavior: "instant" });
    lastShown.current = shownId;
  }, [shownId]);
  return (
    <div className="background-texture relative min-h-[60svh] rounded-b-2xl border border-foreground bg-light px-5 py-8 dark:bg-dark book:bg-sepia md:px-12 md:py-12">
      {isPending ? (
        <output
          aria-label={t("loading")}
          className="block size-6 animate-spin border-2 border-foreground border-t-transparent"
        />
      ) : isError || !data ? (
        <div className="flex flex-col items-start gap-3">
          <p className={cn(LABEL, "text-muted-foreground")}>{t("loadError")}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className={cn(
              LABEL,
              "border border-foreground/30 px-3 py-1.5 hover:border-foreground",
            )}
          >
            {t("retry")}
          </button>
        </div>
      ) : (
        <PageBody
          key={data.id}
          doc={data}
          onRename={onRename}
          onOpenSource={onOpenSource}
        />
      )}
    </div>
  );
}
