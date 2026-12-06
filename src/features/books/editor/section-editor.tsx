"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Content } from "@tiptap/core";
import { EditorContent } from "@tiptap/react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { EditorStyles } from "@/components/document/editor-styles";
import { BlockHandle } from "@/components/escrever/block-handle";
import {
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
import { type BookFull, type BookSection, updateChapter } from "../api";
import { crimsonPro } from "../reader/fonts";
import { ownBookKey } from "./use-book-actions";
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

/** One section of the book open on the desk; key it by the section's id. */
export function SectionEditor({
  book,
  section,
  onSaveState,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
}) {
  return section.document ? (
    <LinkedChapter book={book} section={section} />
  ) : (
    <OwnText book={book} section={section} onSaveState={onSaveState} />
  );
}

function OwnText({
  book,
  section,
  onSaveState,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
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
    className: "focus:outline-none min-h-[40vh]",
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

  // Leaving the section (another one picked) saves what the timer hadn't yet.
  const latest = useRef({ values, hasUnsavedChanges, save });
  latest.current = { values, hasUnsavedChanges, save };
  useEffect(
    () => () => {
      const {
        values: last,
        hasUnsavedChanges: dirty,
        save: flush,
      } = latest.current;
      if (dirty) void flush(last);
    },
    [],
  );

  return (
    <article
      className={cn("mx-auto w-full max-w-[40rem]", crimsonPro.variable)}
    >
      <EditorStyles />
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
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
          className="mt-2 w-full bg-transparent font-book text-4xl font-bold leading-tight outline-none placeholder:text-foreground/25"
        />
      )}
      <div
        className="bt-flow doc-prose font-book mt-8 text-[1.15rem]"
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
              onShowLinkModal={() => setShowLink(true)}
            />
            <EditorBlockMenu editor={editor} />
            <BlockHandle editor={editor} />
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
    <article
      className={cn("mx-auto w-full max-w-[40rem]", crimsonPro.variable)}
    >
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
        {t("linkedLabel")}
      </p>
      <h2 className="mt-2 font-book text-4xl font-bold leading-tight">
        {doc.title}
      </h2>
      {doc.abstract && (
        <p className="mt-3 font-book text-lg text-muted-foreground">
          {doc.abstract}
        </p>
      )}
      <p className="mt-6 text-sm text-muted-foreground">{t("linkedNote")}</p>
      <Link
        href={`/editar/${doc.id}`}
        className="mt-2 inline-block font-mono text-xs uppercase tracking-widest underline underline-offset-4 hover:no-underline"
      >
        {t("editArticle")}
      </Link>
      <div className="mt-10 grid gap-4">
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
