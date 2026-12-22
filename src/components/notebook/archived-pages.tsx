"use client";

import { ArchiveRestore, ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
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
import {
  useArchivedPages,
  useDeletePage,
  useRestorePage,
} from "@/features/notebook/queries";
import type { ArchivedPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const BUTTON =
  "inline-flex h-9 items-center gap-2 border px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50";

/** Pages taken out of the notebook, the last first, each with a way back or out for good. */
export function ArchivedPages() {
  const t = useTranslations("notebook.archived");
  const format = useFormatter();
  const router = useRouter();
  const { data: pages, isError, refetch } = useArchivedPages();
  const restore = useRestorePage();
  const remove = useDeletePage();
  const [deleting, setDeleting] = useState<ArchivedPage>();
  const busy = restore.isPending || remove.isPending;

  const bringBack = (page: ArchivedPage) =>
    restore.mutate(page.id, {
      onSuccess: () =>
        toast.success(t("restored", { title: page.title }), {
          action: {
            label: t("open"),
            onClick: () => router.push(`/notebook/${page.id}`),
          },
        }),
      onError: () => toast.error(t("restoreError")),
    });

  const deleteForGood = (page: ArchivedPage) =>
    remove.mutate(page.id, {
      onSuccess: () => toast.success(t("deleted", { title: page.title })),
      onError: () => toast.error(t("deleteError")),
    });

  return (
    <>
      <Navbar />
      <main className="w-full px-4 py-6 md:px-16">
        <header className="pb-6">
          <Link
            href="/notebook"
            className={cn(
              LABEL,
              "touch-target inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
            )}
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            {t("back")}
          </Link>
          <h1 className="mt-2 font-serif text-4xl leading-none">
            {t("title")}
          </h1>
        </header>
        {isError ? (
          <button
            type="button"
            onClick={() => refetch()}
            className={cn(LABEL, "underline underline-offset-4")}
          >
            {t("error")}
          </button>
        ) : !pages ? (
          <p className={cn(LABEL, "text-muted-foreground")}>{t("loading")}</p>
        ) : pages.length === 0 ? (
          <p className="max-w-md text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <ul className="max-w-[48rem] border-t-2 border-foreground">
            {pages.map((page) => (
              <li
                key={page.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-foreground/20 py-4"
              >
                <div className="min-w-0 flex-1 basis-64">
                  <h2 className="font-serif text-2xl leading-tight wrap-anywhere">
                    {page.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("when", {
                      date: format.dateTime(new Date(page.archivedAt), {
                        dateStyle: "short",
                        timeStyle: "short",
                      }),
                    })}
                    {page.inside > 0 &&
                      ` · ${t("inside", { count: page.inside })}`}
                    {page.parent &&
                      ` · ${t("goesTo", { title: page.parent.title })}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-label={t("deleteLabel", { title: page.title })}
                    disabled={busy}
                    onClick={() => setDeleting(page)}
                    className={cn(
                      LABEL,
                      BUTTON,
                      "border-transparent text-destructive hover:border-destructive",
                    )}
                  >
                    <Trash2 aria-hidden className="size-3.5" />
                    {t("delete")}
                  </button>
                  <button
                    type="button"
                    aria-label={t("restoreTitle", { title: page.title })}
                    disabled={busy}
                    onClick={() => bringBack(page)}
                    className={cn(
                      LABEL,
                      BUTTON,
                      "border-foreground hover:bg-foreground hover:text-background",
                    )}
                  >
                    <ArchiveRestore aria-hidden className="size-3.5" />
                    {t("restore")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <AlertDialog
          open={!!deleting}
          onOpenChange={(o) => !o && setDeleting(undefined)}
        >
          {deleting && (
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("deleteTitle", { title: deleting.title })}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("deleteBody", { count: deleting.inside })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    deleteForGood(deleting);
                    setDeleting(undefined);
                  }}
                >
                  {t("deleteAction")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          )}
        </AlertDialog>
      </main>
    </>
  );
}
