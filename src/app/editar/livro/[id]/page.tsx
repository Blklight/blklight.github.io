"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  addChapter,
  type BookFull,
  type BookSection,
  deleteBook,
  getOwnBook,
  publishBook,
  removeChapter,
  sectionTitle,
} from "@/features/books/api";
import { BookDocumentPicker } from "@/features/books/editor/book-chapters";
import { BookFields } from "@/features/books/editor/book-fields";
import { CoverStudio } from "@/features/books/editor/cover-studio";
import { SectionEditor } from "@/features/books/editor/section-editor";
import {
  type DeskPane,
  SectionRail,
} from "@/features/books/editor/section-rail";
import {
  ownBookKey,
  useBookActions,
} from "@/features/books/editor/use-book-actions";
import { crimsonPro } from "@/features/books/reader/fonts";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import {
  ActionStatus,
  CTA,
  PageHeader,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
  usePrimaryEnter,
} from "@/features/invoices/components/ui";
import { cn } from "@/lib/utils";
import type { SectionKind } from "@/types/api.types";

export default function BookEditorPage() {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light trail:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <BookEditorLoader />
        </div>
      </section>
    </RequireAuth>
  );
}

function BookEditorLoader() {
  const t = useTranslations("bookEditor");
  const { id } = useParams<{ id: string }>();
  const book = useQuery({
    queryKey: ownBookKey(id),
    queryFn: () => getOwnBook(id),
    retry: false,
  });
  if (book.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/escrever" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!book.data) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  return <BookEditor book={book.data} />;
}

/** Whether TipTap JSON holds any text (an image alone counts too). */
function hasText(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const n = node as { type?: string; text?: string; content?: unknown[] };
  if (n.type === "image") return true;
  if (n.text?.trim()) return true;
  return Array.isArray(n.content) && n.content.some(hasText);
}

/**
 * The book desk: the book's spine on the left (cover, details, sections in
 * reading order) and, beside it, whatever is open: a section to write, the
 * book's details, or the cover studio.
 */
function BookEditor({ book }: { book: BookFull }) {
  const t = useTranslations("bookEditor");
  const tk = useTranslations("book.kinds");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [status, announce] = useActionStatus();
  const run = useBookActions(book.id, announce);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [dialog, setDialog] = useState<"publish" | "delete" | null>(null);
  const [removing, setRemoving] = useState<BookSection | null>(null);
  const [picking, setPicking] = useState(false);
  usePrimaryEnter();

  const sections = [...book.chapters].sort((a, b) => a.position - b.position);
  const [pane, setPane] = useState<DeskPane>(
    () => sections.find((s) => s.kind !== "toc")?.id ?? "details",
  );
  const open = sections.find((s) => s.id === pane);
  const shownPane =
    pane === "details" || pane === "cover" || open ? pane : "details";

  const published = book.status === "published";
  const empty = sections.filter(
    (s) => s.kind !== "toc" && !s.document && !hasText(s.content),
  );
  const blocker = !book.category
    ? t("blocker.category")
    : !sections.some((s) => s.kind === "chapter")
      ? t("blocker.chapters")
      : empty.length > 0
        ? t("blocker.empty", {
            list: empty.map((s) => sectionTitle(s) || tk(s.kind)).join(", "),
          })
        : null;
  const outline = cn(buttonVariants({ variant: "outline" }), CTA, "h-10");

  const add = (kind: SectionKind) =>
    run(async () => {
      const created = await addChapter(book.id, { kind });
      setPane(created.id);
    });

  const remove = async () => {
    try {
      await deleteBook(book.id);
      await queryClient.invalidateQueries({ queryKey: ["my-books"] });
      router.push("/escrever");
    } catch {
      announce(t("saveError"), "error");
    }
  };

  return (
    <div className={cn("px-4 py-8 md:px-8", crimsonPro.variable)}>
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-3">
            <Link
              href="/escrever"
              className="hover:underline underline-offset-4"
            >
              {t("back")}
            </Link>
            <span>{t(published ? "published" : "draft")}</span>
            <span className="normal-case tracking-normal" aria-live="polite">
              {t(`save.${saveState}`)}
            </span>
          </span>
        }
        title={book.title || t("untitled")}
        actions={
          <>
            <button
              type="button"
              className={outline}
              onClick={() => setDialog("delete")}
            >
              {t("delete")}
            </button>
            <Link href={`/editar/livro/${book.id}/previa`} className={outline}>
              {t("preview")}
            </Link>
            {published ? (
              <Link
                href={`/${book.author.username}/livros/${book.slug}`}
                data-primary
                className={PRIMARY}
              >
                {t("view")}
                <PrimaryArrow />
              </Link>
            ) : (
              <button
                type="button"
                data-primary
                className={PRIMARY}
                disabled={!!blocker}
                onClick={() => setDialog("publish")}
              >
                {t("publish")}
                <PrimaryArrow />
              </button>
            )}
          </>
        }
      />
      <div className="-mt-6 mb-8 flex flex-col gap-1">
        {!published && blocker && (
          <p className="text-sm text-muted-foreground">{blocker}</p>
        )}
        <ActionStatus status={status} />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20">
          <SectionRail
            book={book}
            pane={shownPane}
            onPane={setPane}
            onAdd={add}
            onAddPublished={() => setPicking(true)}
            onRemove={setRemoving}
            run={run}
          />
        </div>
        <main
          className={cn(
            "min-w-0 border border-foreground/15 bg-background/60 px-5 py-10 md:px-12",
          )}
        >
          {shownPane === "details" ? (
            <div className="mx-auto max-w-xl">
              <BookFields book={book} onSaveState={setSaveState} />
            </div>
          ) : shownPane === "cover" ? (
            <CoverStudio book={book} onSaveState={setSaveState} />
          ) : open?.kind === "toc" ? (
            <div className="mx-auto max-w-[40rem]">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
                {tk("toc")}
              </p>
              <p className="mt-4 font-book text-xl">{t("tocNote")}</p>
            </div>
          ) : open ? (
            <SectionEditor
              key={open.id}
              book={book}
              section={open}
              onSaveState={setSaveState}
            />
          ) : null}
        </main>
      </div>

      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("addPublished")}</DialogTitle>
          </DialogHeader>
          <BookDocumentPicker
            book={book}
            run={(edit) =>
              run(edit).then(() => {
                setPicking(false);
              })
            }
          />
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("removeTitle", {
                title: removing
                  ? sectionTitle(removing) || tk(removing.kind)
                  : "",
              })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(removing?.document ? "removeLinkedBody" : "removeBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const section = removing;
                setRemoving(null);
                if (section) run(() => removeChapter(book.id, section.id));
              }}
            >
              {t("removeConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(dialog === "delete" ? "deleteTitle" : "confirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(dialog === "delete" ? "deleteBody" : "confirmBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const action = dialog;
                setDialog(null);
                if (action === "delete") remove();
                else
                  run(() => publishBook(book.id)).then(() =>
                    announce(t("publishedNow")),
                  );
              }}
            >
              {t(dialog === "delete" ? "delete" : "publish")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
