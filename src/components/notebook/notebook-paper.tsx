"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { Editor } from "@tiptap/react";
import { Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { EditorArea } from "@/components/escrever/editor/editor-area";
import { LinkModal } from "@/components/escrever/modals";
import { useDocumentTiptap } from "@/components/escrever/use-document-tiptap";
import { updateDocument } from "@/features/documents/api";
import { documentKeys, useMyDocument } from "@/features/documents/queries";
import { cellKind, NotebookCells } from "@/features/notebook/cells";
import { useCreatePage } from "@/features/notebook/queries";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { cn } from "@/lib/utils";
import { CellLayer } from "./cell-layer";
import { NoteWithView } from "./note-view";
import { SourceWithView } from "./source-view";
import { SubpageWithView } from "./subpage-view";

const NOTEBOOK_EXTENSIONS = [
  SubpageWithView,
  NoteWithView,
  SourceWithView,
  NotebookCells,
];
const isCell = (node: PMNode) => !!cellKind(node);

import type { MyDocumentDetail } from "@/types/api.types";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const SAVE_DELAY = 800;

type SaveState = "saved" | "saving" | "error";

/** Saves the body a moment after typing stops, and whatever is pending when the page closes. */
function useBodySave(id: string, updatedAt: string) {
  const queryClient = useQueryClient();
  const pending = useRef<Record<string, unknown> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<SaveState>("saved");
  const [savedAt, setSavedAt] = useState(() => new Date(updatedAt));

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const content = pending.current;
    if (!content) return;
    pending.current = null;
    setState("saving");
    try {
      const saved = await updateDocument(id, { content });
      // Reopening the tab reads the cache: keep it on what was saved.
      queryClient.setQueryData<MyDocumentDetail>(
        documentKeys.detail(id),
        (old) =>
          old
            ? { ...old, content, updatedAt: saved.updatedAt ?? old.updatedAt }
            : old,
      );
      setSavedAt(new Date());
      setState("saved");
    } catch {
      pending.current ??= content;
      setState("error");
    }
  }, [id, queryClient]);

  const queue = useCallback(
    (editor: Editor) => {
      pending.current = editor.getJSON() as Record<string, unknown>;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY);
    },
    [flush],
  );

  useEffect(() => () => void flush(), [flush]);
  return { state, savedAt, queue, flush };
}

function PageBody({
  doc,
  onRename,
  onOpenSource,
}: {
  doc: MyDocumentDetail;
  onRename: (title: string) => void;
  onOpenSource: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.page");
  const format = useFormatter();
  const [title, setTitle] = useState(doc.title);
  const [linkOpen, setLinkOpen] = useState(false);
  const { state, savedAt, queue, flush } = useBodySave(doc.id, doc.updatedAt);
  const editor = useDocumentTiptap({
    content: doc.content,
    placeholder: t("placeholder"),
    onUpdate: queue,
    className: "focus:outline-none min-h-[40vh] text-foreground",
    variant: "notebook",
    extensions: NOTEBOOK_EXTENSIONS,
  });
  const router = useRouter();
  const createPage = useCreatePage();
  const untitled = t("untitled");

  // The "Página" block and Enter on a subpage reach the app through the node's storage.
  useEffect(() => {
    if (!editor) return;
    editor.storage.subpage.create = async () => {
      const page = await createPage.mutateAsync({
        title: untitled,
        parentId: doc.id,
      });
      return page.id;
    };
    editor.storage.subpage.open = (pageId) =>
      router.push(`/notebook/${pageId}`);
    editor.storage.source.open = onOpenSource;
  }, [editor, createPage.mutateAsync, untitled, doc.id, router, onOpenSource]);

  const commitTitle = () => {
    const next = title.trim();
    if (next && next !== doc.title) onRename(next);
    else setTitle(doc.title);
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

  return (
    <>
      <div className="absolute top-4 right-4 hidden md:flex">
        <span className="rounded-xs border border-foreground/20 bg-background/80 px-2 py-1 backdrop-blur-sm">
          {status}
        </span>
      </div>
      <h1 className="md:max-w-[calc(100%-12rem)]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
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
          className="w-full bg-transparent font-serif text-4xl leading-[1.05] outline-none placeholder:text-muted-foreground/60 md:text-5xl"
        />
      </h1>
      <p className="mt-3 md:hidden" aria-live="polite">
        {status}
      </p>
      <p className="sr-only" aria-live="polite">
        {state === "saved" ? "" : stamp}
      </p>
      <div className="mt-6 font-serif">
        {editor && (
          <EditorArea
            editor={editor}
            isDesignMode={false}
            isContract={false}
            typography="serif"
            paperColors={null}
            contractParties={[]}
            onShowLinkModal={() => setLinkOpen(true)}
            handleSkip={isCell}
          >
            <CellLayer editor={editor} />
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
  onRename: (title: string) => void;
  /** "Abrir no trecho" on a source block. */
  onOpenSource: (source: SourceAttrs) => void;
}) {
  const t = useTranslations("notebook.page");
  const { data, isPending, isError, refetch } = useMyDocument(id);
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
