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
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  type BookFull,
  deleteBook,
  getOwnBook,
  publishBook,
} from "@/features/books/api";
import {
  BookChapters,
  BookDocumentPicker,
} from "@/features/books/editor/book-chapters";
import { BookFields } from "@/features/books/editor/book-fields";
import {
  ownBookKey,
  useBookActions,
} from "@/features/books/editor/use-book-actions";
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

function BookEditor({ book }: { book: BookFull }) {
  const t = useTranslations("bookEditor");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [status, announce] = useActionStatus();
  const run = useBookActions(book.id, announce);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [dialog, setDialog] = useState<"publish" | "delete" | null>(null);
  usePrimaryEnter();

  const published = book.status === "published";
  const blocker = !book.category
    ? "category"
    : book.chapters.length === 0
      ? "chapters"
      : null;
  const outline = cn(buttonVariants({ variant: "outline" }), CTA, "h-10");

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
    <div className="px-4 py-10 md:px-8">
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
          <p className="text-sm text-muted-foreground">
            {t(`blocker.${blocker}`)}
          </p>
        )}
        <ActionStatus status={status} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)_minmax(0,24rem)]">
        <BookFields book={book} onSaveState={setSaveState} />
        <BookChapters book={book} run={run} />
        <div className="lg:col-start-2 xl:col-start-3">
          <BookDocumentPicker book={book} run={run} />
        </div>
      </div>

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
