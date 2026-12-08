"use client";

import { useQueryClient } from "@tanstack/react-query";
import type { Content } from "@tiptap/core";
import { EditorContent, useEditorState } from "@tiptap/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { EditorStyles } from "@/components/document/editor-styles";
import { BlockHandle } from "@/components/escrever/block-handle";
import { DocumentPaperFooter } from "@/components/escrever/document-paper-footer";
import {
  ACTION,
  DocumentPaperHeader,
} from "@/components/escrever/document-paper-header";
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
import type { BookFace } from "@/types/api.types";
import {
  type BookFull,
  type BookSection,
  sectionTitle,
  updateChapter,
} from "../api";
import { ownBookKey } from "../editor/use-book-actions";
import { crimsonPro } from "../reader/fonts";
import type { SaveBook } from "./use-book-save";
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

/** The faces a book is set in, named as the reader sets them. */
const BOOK_FACES = [
  { id: "serif", name: "Crimson Pro", family: "font-book" },
  { id: "sans", name: "Inter", family: "font-sans" },
  { id: "mono", name: "JetBrains Mono", family: "font-mono" },
];
const BAR_BLOCKS = BOOK_INSERT_GROUPS.map((group) => group.blocks);
/** The sheet has no border, so a shadow on every side shows where the page ends. */
const SHEET =
  "bt-sheet background-texture relative px-6 py-12 text-[oklch(0.2_0_0)] shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_0_28px_-4px_rgb(0_0_0/0.22),0_28px_48px_-20px_rgb(0_0_0/0.35)] dark:text-[oklch(0.92_0.01_85)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),0_0_28px_-4px_rgb(0_0_0/0.65),0_28px_48px_-20px_rgb(0_0_0/0.8)] md:px-14 md:py-16";

/**
 * One section written full screen, on a sheet like the book's page that grows
 * down, between the article editor's ink bars: tabs and blocks on top, word
 * count under it. Previous/next save what is pending before they turn; key it
 * by the section's id.
 */
export function SectionWriter({
  book,
  section,
  onSaveState,
  saveState,
  save,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
  saveState?: SaveState;
  /** Saves the book's own fields (its face, from the bar). */
  save?: SaveBook;
}) {
  const t = useTranslations("bookDesk.writer");
  const tk = useTranslations("book.kinds");
  const tf = useTranslations("bookDesk.flatplan");
  const router = useRouter();
  const flush = useRef<() => Promise<unknown>>(() => Promise.resolve());

  const order = [...book.chapters]
    .sort((a, b) => a.position - b.position)
    .filter((s) => s.kind !== "toc");
  const at = order.findIndex((s) => s.id === section.id);
  const chapters = order.filter((s) => s.kind === "chapter");
  const chapterNo = chapters.findIndex((s) => s.id === section.id) + 1;
  const desk = `/edit/book/${book.id}`;
  const where =
    chapterNo > 0 ? tf("chapterNo", { n: chapterNo }) : tk(section.kind);

  const go = async (target?: BookSection) => {
    if (!target) return;
    await flush.current();
    router.push(`${desk}?section=${target.id}`);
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
  const back = (
    <Link href={desk} className={cn(ACTION, "px-2")}>
      <ArrowLeft aria-hidden />
      {t("desk")}
    </Link>
  );

  return (
    <div className={cn("px-4 py-8 md:px-6", crimsonPro.variable)}>
      <div className="mx-auto max-w-3xl">
        {section.document ? (
          <>
            <nav
              aria-label={t("bar")}
              className="mb-6 flex items-center gap-4 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground"
            >
              <Link
                href={desk}
                className="inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                {t("desk")}
              </Link>
              <span>{where}</span>
            </nav>
            <div className={SHEET}>
              <LinkedChapter book={book} section={section} />
            </div>
          </>
        ) : (
          <OwnText
            book={book}
            section={section}
            onSaveState={onSaveState}
            flushRef={flush}
            chrome={{ where, back, saveState, save }}
          />
        )}
        <div className="mt-6 flex justify-between gap-4">
          <div className="flex min-w-0 flex-1">
            {neighbour(order[at - 1], "prev")}
          </div>
          <div className="flex min-w-0 flex-1 justify-end">
            {neighbour(order[at + 1], "next")}
          </div>
        </div>
      </div>
    </div>
  );
}

interface Chrome {
  where: string;
  back: ReactNode;
  saveState?: SaveState;
  save?: SaveBook;
}

function OwnText({
  book,
  section,
  onSaveState,
  flushRef,
  chrome,
}: {
  book: BookFull;
  section: BookSection;
  onSaveState: (state: SaveState) => void;
  flushRef: React.RefObject<() => Promise<unknown>>;
  chrome: Chrome;
}) {
  const t = useTranslations("bookEditor");
  const tk = useTranslations("book.kinds");
  const tErr = useTranslations("bookEditor.save");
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

  const [face, setFace] = useState(book.face);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const wasSaving = useRef(false);
  useEffect(() => {
    if (chrome.saveState === "saved" && wasSaving.current)
      setLastSaved(new Date());
    wasSaving.current = chrome.saveState === "saving";
  }, [chrome.saveState]);
  const counts = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const text = e?.getText() ?? "";
      return {
        words: text.split(/\s+/).filter(Boolean).length,
        chars: text.length,
      };
    },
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

  if (!editor) return null;
  return (
    <div className="relative">
      <DocumentPaperHeader
        editor={editor}
        status={book.status === "published" ? "published" : "draft"}
        type="book"
        typeLabel={chrome.where}
        typography={face}
        typographyOptions={BOOK_FACES}
        onTypographyChange={(next) => {
          // BOOK_FACES only offers serif, sans and mono.
          const face = next as BookFace;
          setFace(face);
          chrome.save?.({ face });
        }}
        blocks={BAR_BLOCKS}
        actions={chrome.back}
        save={{ lastSaved, isSaving: chrome.saveState === "saving" }}
      />
      <div className={SHEET}>
        <article data-face={face}>
          <EditorStyles />
          <p className="text-center font-mono text-[0.65rem] uppercase tracking-[0.3em] opacity-60">
            {tk(section.kind)}
          </p>
          {hasTitle && (
            <input
              aria-label={t("sectionTitle")}
              placeholder={
                section.kind === "chapter"
                  ? t("chapterTitle")
                  : tk(section.kind)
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
      </div>
      <DocumentPaperFooter
        wordCount={counts?.words ?? 0}
        charCount={counts?.chars ?? 0}
      />
      {chrome.saveState === "error" && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {tErr("error")}
        </p>
      )}
    </div>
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
        href={`/edit/${doc.id}`}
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
