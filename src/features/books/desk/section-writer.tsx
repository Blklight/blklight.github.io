"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Content } from "@tiptap/core";
import { EditorContent } from "@tiptap/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { EditorStyles } from "@/components/document/editor-styles";
import { BlockHandle } from "@/components/escrever/block-handle";
import {
  BOOK_INSERT_GROUPS,
  BOOK_TEXT_BLOCKS,
  EditorBlockMenu,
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
        className="mx-auto mb-6 flex max-w-[44rem] flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground"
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
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
  flushRef: React.RefObject<() => Promise<unknown>>;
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
            <EditorBlockMenu editor={editor} groups={BOOK_INSERT_GROUPS} />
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
