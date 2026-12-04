"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  getOwnTrail,
  publishTrail,
  type TrailFull,
} from "@/features/dossier/api";
import { DocumentPicker } from "@/features/dossier/editor/document-picker";
import {
  type SaveState,
  TrailFields,
} from "@/features/dossier/editor/trail-fields";
import { TrailIndexEditor } from "@/features/dossier/editor/trail-index-editor";
import {
  ownTrailKey,
  useTrailActions,
} from "@/features/dossier/editor/use-trail-actions";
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

export default function TrailEditorPage() {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light trail:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <TrailEditorLoader />
        </div>
      </section>
    </RequireAuth>
  );
}

function TrailEditorLoader() {
  const t = useTranslations("trailEditor");
  const { id } = useParams<{ id: string }>();
  const trail = useQuery({
    queryKey: ownTrailKey(id),
    queryFn: () => getOwnTrail(id),
    retry: false,
  });
  if (trail.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/escrever" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!trail.data) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  return <TrailEditor trail={trail.data} />;
}

function TrailEditor({ trail }: { trail: TrailFull }) {
  const t = useTranslations("trailEditor");
  const [status, announce] = useActionStatus();
  const run = useTrailActions(trail, announce);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [confirm, setConfirm] = useState(false);
  usePrimaryEnter();

  const published = trail.status === "published";
  const blocker = !trail.category
    ? "category"
    : trail.items.length === 0
      ? "documents"
      : null;
  const outline = cn(buttonVariants({ variant: "outline" }), CTA, "h-10");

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
        title={trail.title || t("untitled")}
        actions={
          <>
            <Link
              href={`/editar/trilha/${trail.id}/previa`}
              className={outline}
            >
              {t("preview")}
            </Link>
            {published ? (
              <Link
                href={`/${trail.author.username}/trilhas/${trail.slug}`}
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
                onClick={() => setConfirm(true)}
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

      {/* xl: fields | documents | index. lg: fields and documents | index. Phone: fields, index, documents. */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <TrailFields trail={trail} onSaveState={setSaveState} />
        </div>
        <div className="min-w-0 lg:row-span-2 lg:col-start-2 xl:col-start-3 xl:row-span-1">
          <div className="lg:sticky lg:top-16">
            <TrailIndexEditor trail={trail} run={run} />
          </div>
        </div>
        <div className="min-w-0 lg:col-start-1 xl:col-start-2 xl:row-start-1">
          <DocumentPicker trail={trail} run={run} />
        </div>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("confirmBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirm(false);
                run(() => publishTrail(trail.id)).then(() =>
                  announce(t("publishedNow")),
                );
              }}
            >
              {t("publish")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
