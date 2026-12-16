"use client";

import { ArchiveRestore, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { useArchivedPages, useRestorePage } from "@/features/notebook/queries";
import type { ArchivedPage } from "@/features/notebook/types";
import { cn } from "@/lib/utils";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** Pages taken out of the notebook, the last first, each with a way back. */
export function ArchivedPages() {
  const t = useTranslations("notebook.archived");
  const format = useFormatter();
  const router = useRouter();
  const { data: pages, isError, refetch } = useArchivedPages();
  const restore = useRestorePage();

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

  return (
    <>
      <Navbar />
      <main className="w-full px-4 py-6 md:px-16">
        <header className="pb-6">
          <Link
            href="/notebook"
            className={cn(
              LABEL,
              "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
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
                <button
                  type="button"
                  aria-label={t("restoreTitle", { title: page.title })}
                  disabled={restore.isPending}
                  onClick={() => bringBack(page)}
                  className={cn(
                    LABEL,
                    "inline-flex h-9 items-center gap-2 border border-foreground px-3 hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50",
                  )}
                >
                  <ArchiveRestore aria-hidden className="size-3.5" />
                  {t("restore")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
