"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Content } from "@tiptap/core";
import { type Editor, EditorContent, useEditorState } from "@tiptap/react";
import { ArrowLeft, ArrowRight, Redo, Undo } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Fragment, useEffect, useRef, useState } from "react";
import { EditorStyles } from "@/components/document/editor-styles";
import { BlockHandle } from "@/components/escrever/block-handle";
import {
  BOOK_INSERT_GROUPS,
  BOOK_TEXT_BLOCKS,
  EditorBubbleMenu,
} from "@/components/escrever/editor-toolbar";
import { ImageInsertDialog } from "@/components/escrever/image-insert";
import { LinkModal } from "@/components/escrever/modals";
import { SlashMenu } from "@/components/escrever/slash-command";
import { useAutosave } from "@/components/escrever/use-autosave";
import { useDocumentTiptap } from "@/components/escrever/use-document-tiptap";
import { Textarea } from "@/components/ui/textarea";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import { cn } from "@/lib/utils";
import {
  type BookFull,
  type BookSection,
  sectionTitle,
  updateChapter,
} from "../api";
import { ownBookKey } from "../editor/use-book-actions";
import { crimsonPro } from "../reader/fonts";
import "../reader/page-turner.css";

/** Front matter set alone, without a title of its own. */
const UNTITLED: BookSection["kind"][] = ["dedication", "epigraph"];

type Patch = Pick<BookSection, "title" | "content" | "introText" | "outroText">;

/** Keeps the cached book in step with a section's saved fields, so going back to it shows what was written. */
function useCacheSection(bookId: string, sectionId: string) {
  const queryClient = useQueryClient();
  return (patch: Partial<Patch>) =>
    queryClient.setQueryData<BookFull>(ownBookKey(bookId), (book) =>
      book
        ? {
            ...book,
            chapters: book.chapters.map((c) =>
              c.id === sectionId ? { ...c, ...patch } : c,
            ),
          }
        : book,
    );
}

/**
 * One section written full screen, on a sheet like the book's page that grows
 * down. Previous/next save what is pending before they turn; key it by the
 * section's id.
 */
export function SectionWriter({
  book,
  section,
  onSaveState,
  saveState,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
  saveState?: SaveState;
}) {
  const t = useTranslations("bookDesk.writer");
  const ts = useTranslations("bookEditor.save");
  const tk = useTranslations("book.kinds");
  const router = useRouter();
  const flush = useRef<() => Promise<unknown>>(() => Promise.resolve());
  const [editor, setEditor] = useState<Editor | null>(null);

  const order = [...book.chapters]
    .sort((a, b) => a.position - b.position)
    .filter((s) => s.kind !== "toc");
  const at = order.findIndex((s) => s.id === section.id);
  const chapters = order.filter((s) => s.kind === "chapter");
  const chapterNo = chapters.findIndex((s) => s.id === section.id) + 1;
  const desk = `/editar/livro/${book.id}`;

  const go = async (target?: BookSection) => {
    if (!target) return;
    await flush.current();
    router.push(`${desk}?secao=${target.id}`);
  };
  const neighbour = (target: BookSection | undefined, dir: "prev" | "next") =>
    target && (
      <button
        type="button"
        onClick={() => go(target)}
        className="inline-flex min-w-0 max-w-full items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        {dir === "prev" && (
          <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
        )}
        <span className="truncate">
          {t(dir)} · {sectionTitle(target) || tk(target.kind)}
        </span>
        {dir === "next" && (
          <ArrowRight className="size-3.5 shrink-0" aria-hidden />
        )}
      </button>
    );

  return (
    <div className={cn("px-4 py-6 md:px-8", crimsonPro.variable)}>
      <nav
        aria-label={t("bar")}
        className="sticky top-12 z-30 mx-auto mb-6 flex max-w-[44rem] flex-wrap items-center gap-x-4 gap-y-2 border-b border-foreground/20 bg-background/90 py-2 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground backdrop-blur lg:top-[3.6rem]"
      >
        <Link
          href={desk}
          className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          {t("desk")}
        </Link>
        <span>
          {chapterNo > 0
            ? t("chapterOf", { n: chapterNo, total: chapters.length })
            : tk(section.kind)}
        </span>
        {editor && <WriterTools editor={editor} />}
        {saveState && (
          <span
            className="ml-auto normal-case tracking-normal"
            aria-live="polite"
          >
            {ts(saveState)}
          </span>
        )}
      </nav>
      <div className="bt-sheet background-texture mx-auto max-w-[44rem] px-6 py-12 text-[oklch(0.2_0_0)] shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] dark:text-[oklch(0.92_0.01_85)] md:px-14 md:py-16">
        {section.document ? (
          <LinkedChapter book={book} section={section} />
        ) : (
          <OwnText
            book={book}
            section={section}
            onSaveState={onSaveState}
            flushRef={flush}
            onEditor={setEditor}
          />
        )}
      </div>
      <div className="mx-auto mt-6 flex max-w-[44rem] justify-between gap-4">
        <div className="flex min-w-0 flex-1">
          {neighbour(order[at - 1], "prev")}
        </div>
        <div className="flex min-w-0 flex-1 justify-end">
          {neighbour(order[at + 1], "next")}
        </div>
      </div>
    </div>
  );
}

function OwnText({
  book,
  section,
  onSaveState,
  flushRef,
  onEditor,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
  flushRef: React.RefObject<() => Promise<unknown>>;
  onEditor: (editor: Editor | null) => void;
}) {
  const t = useTranslations("bookEditor");
  const tk = useTranslations("book.kinds");
  const cache = useCacheSection(book.id, section.id);
  const [title, setTitle] = useState(section.title ?? "");
  const [content, setContent] = useState(section.content);
  const [showLink, setShowLink] = useState(false);
  const hasTitle = !UNTITLED.includes(section.kind);

  const editor = useDocumentTiptap({
    content: section.content as Content | null,
    placeholder: t(`placeholder.${section.kind}`),
    className: "focus:outline-none min-h-[50vh]",
    variant: "book",
    onUpdate: (e) => setContent(e.getJSON()),
  });

  useEffect(() => {
    onEditor(editor);
    return () => onEditor(null);
  }, [editor, onEditor]);

  const values = { title: title.trim() || null, content };
  const save = async (patch = values) => {
    onSaveState("saving");
    try {
      await updateChapter(book.id, section.id, patch);
      cache(patch);
      onSaveState("saved");
      return true;
    } catch {
      onSaveState("error");
      return false;
    }
  };
  const { hasUnsavedChanges } = useAutosave({
    values,
    enabled: true,
    onSave: () => save(),
    delay: 1200,
  });
  useEffect(() => {
    if (hasUnsavedChanges) onSaveState("pending");
  }, [hasUnsavedChanges, onSaveState]);

  // Turning to another section, or leaving, saves what the timer hadn't yet.
  const latest = useRef({ values, hasUnsavedChanges, save });
  latest.current = { values, hasUnsavedChanges, save };
  flushRef.current = () => {
    const {
      values: last,
      hasUnsavedChanges: dirty,
      save: run,
    } = latest.current;
    if (!dirty) return Promise.resolve();
    latest.current = { ...latest.current, hasUnsavedChanges: false };
    return run(last);
  };
  useEffect(
    () => () => {
      const {
        values: last,
        hasUnsavedChanges: dirty,
        save: run,
      } = latest.current;
      if (dirty) void run(last);
    },
    [],
  );

  return (
    <article data-face={book.face}>
      <EditorStyles />
      <p className="text-center font-mono text-[0.65rem] uppercase tracking-[0.3em] opacity-60">
        {tk(section.kind)}
      </p>
      {hasTitle && (
        <input
          aria-label={t("sectionTitle")}
          placeholder={
            section.kind === "chapter" ? t("chapterTitle") : tk(section.kind)
          }
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-3 w-full bg-transparent text-center font-book text-4xl font-bold leading-tight outline-none placeholder:opacity-25"
        />
      )}
      <div
        className="bt-flow doc-prose font-book mt-10 text-[1.15rem]"
        data-kind={section.kind}
      >
        {editor && (
          <>
            <EditorContent
              editor={editor}
              className={cn(UNTITLED.includes(section.kind) && "bt-bare")}
            />
            <EditorBubbleMenu
              editor={editor}
              variant="book"
              onShowLinkModal={() => setShowLink(true)}
            />
            <BlockHandle editor={editor} blocks={BOOK_TEXT_BLOCKS} />
            <SlashMenu />
            <ImageInsertDialog />
            <LinkModal
              isOpen={showLink}
              onClose={() => setShowLink(false)}
              onSubmit={(url: string) => {
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .setLink({ href: url })
                  .run();
                setShowLink(false);
              }}
              initialUrl={editor.getAttributes("link").href || ""}
            />
          </>
        )}
      </div>
    </article>
  );
}

/** A chapter that reads one of the author's published articles: edited where the article lives. */
function LinkedChapter({
  book,
  section,
}: {
  book: BookFull;
  section: BookSection;
}) {
  const t = useTranslations("bookEditor");
  const cache = useCacheSection(book.id, section.id);
  const doc = section.document;
  const saveNote = (key: "introText" | "outroText", value: string) => {
    const text = value.trim() || null;
    if (text === section[key]) return;
    updateChapter(book.id, section.id, { [key]: text })
      .then(() => cache({ [key]: text }))
      .catch(() => {});
  };
  if (!doc) return null;
  return (
    <article data-face={book.face} className="font-book">
      <p className="text-center font-mono text-[0.65rem] uppercase tracking-[0.3em] opacity-60">
        {t("linkedLabel")}
      </p>
      <h2 className="mt-3 text-center text-4xl font-bold leading-tight">
        {doc.title}
      </h2>
      {doc.abstract && (
        <p className="mt-4 text-center text-lg opacity-75">{doc.abstract}</p>
      )}
      <p className="mt-8 font-sans text-sm opacity-75">{t("linkedNote")}</p>
      <Link
        href={`/editar/${doc.id}`}
        className="mt-2 inline-block font-mono text-xs uppercase tracking-widest underline underline-offset-4 hover:no-underline"
      >
        {t("editArticle")}
      </Link>
      <div className="mt-10 grid gap-4 font-sans">
        <label
          htmlFor={`introText-${section.id}`}
          className="grid gap-1.5 text-sm"
        >
          {t("introPlaceholder")}
          <Textarea
            id={`introText-${section.id}`}
            rows={2}
            maxLength={1000}
            defaultValue={section.introText ?? ""}
            onBlur={(e) => saveNote("introText", e.target.value)}
          />
        </label>
        <label
          htmlFor={`outroText-${section.id}`}
          className="grid gap-1.5 text-sm"
        >
          {t("outroPlaceholder")}
          <Textarea
            id={`outroText-${section.id}`}
            rows={2}
            maxLength={1000}
            defaultValue={section.outroText ?? ""}
            onBlur={(e) => saveNote("outroText", e.target.value)}
          />
        </label>
      </div>
    </article>
  );
}

const BAR_BLOCKS = BOOK_INSERT_GROUPS.flatMap((group) => group.blocks);
const tool =
  "grid size-7 place-items-center text-foreground hover:bg-foreground/10 disabled:opacity-30 aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-foreground [&_svg]:size-4";

/** The book's blocks, in the bar above the sheet: the same set as "/". */
function WriterTools({ editor }: { editor: Editor }) {
  const t = useTranslations("editor");
  const tb = useTranslations("blocks");
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      undo: e.can().undo(),
      redo: e.can().redo(),
      active: BAR_BLOCKS.map((block) => block.isActive?.(e) ?? false),
    }),
  });
  let at = 0;
  return (
    <div
      role="toolbar"
      aria-label={t("formatting")}
      className="flex items-center gap-0.5 normal-case tracking-normal"
    >
      {BOOK_INSERT_GROUPS.map((group, g) => (
        <Fragment key={group.id}>
          {g > 0 && (
            <span aria-hidden className="mx-1 h-4 w-px bg-foreground/25" />
          )}
          {group.blocks.map((block) => {
            const i = at++;
            return (
              <button
                key={block.id}
                type="button"
                title={tb(`items.${block.id}`)}
                aria-label={tb(`items.${block.id}`)}
                aria-pressed={block.isActive ? state.active[i] : undefined}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => block.run(editor)}
                className={tool}
              >
                {block.icon}
              </button>
            );
          })}
        </Fragment>
      ))}
      <span aria-hidden className="mx-1 h-4 w-px bg-foreground/25" />
      <button
        type="button"
        title={t("undo")}
        aria-label={t("undo")}
        disabled={!state.undo}
        onClick={() => editor.chain().focus().undo().run()}
        className={tool}
      >
        <Undo />
      </button>
      <button
        type="button"
        title={t("redo")}
        aria-label={t("redo")}
        disabled={!state.redo}
        onClick={() => editor.chain().focus().redo().run()}
        className={tool}
      >
        <Redo />
      </button>
    </div>
  );
}
