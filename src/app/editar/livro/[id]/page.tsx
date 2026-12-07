"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useState } from "react";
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
  unpublishBook,
} from "@/features/books/api";
import { CatalogCard } from "@/features/books/desk/catalog-card";
import { Flatplan, hasText } from "@/features/books/desk/flatplan";
import { JacketEditor } from "@/features/books/desk/jacket-editor";
import { SectionWriter } from "@/features/books/desk/section-writer";
import { useBookSave } from "@/features/books/desk/use-book-save";
import { BookDocumentPicker } from "@/features/books/editor/book-chapters";
import {
  ownBookKey,
  useBookActions,
} from "@/features/books/editor/use-book-actions";
import { crimsonPro } from "@/features/books/reader/fonts";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import {
  ActionStatus,
  CTA,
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
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <Suspense>
            <BookEditorLoader />
          </Suspense>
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

/**
 * The book desk, a production table: the open jacket and its controls beside
 * the catalogue card, and under them the flatplan of pages. With `?secao=` a
 * section opens full screen to be written.
 */
function BookEditor({ book }: { book: BookFull }) {
  const t = useTranslations("bookEditor");
  const tk = useTranslations("book.kinds");
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const [status, announce] = useActionStatus();
  const run = useBookActions(book.id, announce);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const { save, discard } = useBookSave(book, setSaveState);
  const [dialog, setDialog] = useState<
    "publish" | "unpublish" | "delete" | null
  >(null);
  const [removing, setRemoving] = useState<BookSection | null>(null);
  const [picking, setPicking] = useState(false);
  usePrimaryEnter();

  const sections = [...book.chapters].sort((a, b) => a.position - b.position);
  const writing = sections.find(
    (s) => s.id === params.get("secao") && s.kind !== "toc",
  );
  const desk = `/editar/livro/${book.id}`;

  const published = book.status === "published";
  const empty = sections.filter(
    (s) => s.kind !== "toc" && !s.document && !hasText(s.content),
  );
  const blockers = [
    !book.category && t("blocker.category"),
    !sections.some((s) => s.kind === "chapter") && t("blocker.chapters"),
    empty.length > 0 &&
      t("blocker.empty", {
        list: empty.map((s) => sectionTitle(s) || tk(s.kind)).join(", "),
      }),
  ].filter((b): b is string => !!b);

  const add = (kind: SectionKind) =>
    run(async () => {
      const created = await addChapter(book.id, { kind });
      router.push(`${desk}?secao=${created.id}`);
    });

  const remove = async () => {
    try {
      discard();
      await deleteBook(book.id);
      await queryClient.invalidateQueries({ queryKey: ["my-books"] });
      router.push("/escrever");
    } catch {
      announce(t("saveError"), "error");
    }
  };

  if (writing)
    return (
      <SectionWriter
        key={writing.id}
        book={book}
        section={writing}
        saveState={saveState}
        onSaveState={setSaveState}
        save={save}
      />
    );

  return (
    <div className={cn("px-4 py-6 md:px-8", crimsonPro.variable)}>
      <h1 className="sr-only">{book.title || t("untitled")}</h1>
      <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-foreground pb-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          <Link
            href="/escrever"
            className="text-foreground hover:underline underline-offset-4"
          >
            {t("back")}
          </Link>
          <span>{t(published ? "published" : "draft")}</span>
          <span className="normal-case tracking-normal" aria-live="polite">
            {t(`save.${saveState}`)}
          </span>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {published && (
            <button
              type="button"
              onClick={() => setDialog("unpublish")}
              className="font-mono text-xs uppercase tracking-widest text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
            >
              {t("unpublish")}
            </button>
          )}
          <Link
            href={`${desk}/previa`}
            className={cn(buttonVariants({ variant: "outline" }), CTA, "h-10")}
          >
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
              disabled={blockers.length > 0}
              onClick={() => setDialog("publish")}
            >
              {t("publish")}
              <PrimaryArrow />
            </button>
          )}
        </div>
        <ActionStatus status={status} />
      </div>

      <JacketEditor
        book={book}
        save={save}
        aside={
          <CatalogCard
            book={book}
            save={save}
            blockers={published ? [] : blockers}
            onDelete={() => setDialog("delete")}
          />
        }
      />

      <div className="mt-12">
        <Flatplan
          book={book}
          run={run}
          onOpen={(section) =>
            section.kind === "toc"
              ? announce(t("tocNote"))
              : router.push(`${desk}?secao=${section.id}`)
          }
          onAdd={add}
          onAddPublished={() => setPicking(true)}
          onRemove={setRemoving}
        />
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
              {t(
                dialog === "delete"
                  ? "deleteTitle"
                  : dialog === "unpublish"
                    ? "unpublishTitle"
                    : "confirmTitle",
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                dialog === "delete"
                  ? "deleteBody"
                  : dialog === "unpublish"
                    ? "unpublishBody"
                    : "confirmBody",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const action = dialog;
                setDialog(null);
                if (action === "delete") remove();
                else if (action === "unpublish")
                  run(() => unpublishBook(book.id)).then(() =>
                    announce(t("unpublishedNow")),
                  );
                else
                  run(() => publishBook(book.id)).then(() =>
                    announce(t("publishedNow")),
                  );
              }}
            >
              {t(dialog ?? "publish")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
