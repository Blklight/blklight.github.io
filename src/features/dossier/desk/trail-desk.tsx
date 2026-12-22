"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import type { SaveState } from "@/components/page-actions";
import {
  CTA,
  PRIMARY,
  PrimaryArrow,
  usePrimaryEnter,
} from "@/components/page-actions";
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
import { cn } from "@/lib/utils";
import type { TrailFull } from "../api";
import { flattenOrder, groupItems } from "../trail-order";
import { AddSheets } from "./add-sheets";
import { SheetPanel } from "./sheet-panel";
import { SheetStrips } from "./sheet-strips";
import { TrailCard } from "./trail-card";
import { type DeskActions, type DeskDocument, isPublished } from "./types";

/**
 * The trail's desk: the folder's cover and record on top, every sheet laid out
 * by tab under them. It only draws the trail and reports what the author does;
 * saving is up to `actions`.
 */
export function TrailDesk({
  trail,
  actions,
  categories,
  documents,
  documentsLoading,
  query,
  onQuery,
  saveState,
  status,
}: {
  trail: TrailFull;
  actions: DeskActions;
  categories: { id: string; name: string }[];
  /** The author's documents that match `query`. */
  documents: DeskDocument[];
  documentsLoading?: boolean;
  query: string;
  onQuery: (query: string) => void;
  saveState: SaveState;
  /** The last action's result, read out. */
  status?: ReactNode;
}) {
  const t = useTranslations("trailDesk");
  const [openId, setOpenId] = useState<string>();
  const [adding, setAdding] = useState<string | null>();
  const [confirm, setConfirm] = useState<"publish" | "unpublish" | "delete">();
  usePrimaryEnter();

  const published = trail.status === "published";
  const order = flattenOrder(groupItems(trail.sections, trail.items));
  const toWrite = trail.items.filter((i) => !isPublished(i));
  const blockers = [
    !trail.category && t("blocker.category"),
    toWrite.length === trail.items.length && t("blocker.published"),
  ].filter((b): b is string => !!b);
  const inTrail = new Set(trail.items.map((i) => i.document.id));

  return (
    <div className="px-4 py-6 md:px-8">
      <h1 className="sr-only">{trail.title || t("untitled")}</h1>
      <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-foreground pb-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          <Link
            href="/write"
            className="touch-target text-foreground underline-offset-4 hover:underline"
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
              onClick={() => setConfirm("unpublish")}
              className="touch-target font-mono text-xs uppercase tracking-widest text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              {t("unpublish")}
            </button>
          )}
          <Link
            href={`/edit/trail/${trail.id}/preview`}
            className={cn(buttonVariants({ variant: "outline" }), CTA, "h-10")}
          >
            {t("preview")}
          </Link>
          {published ? (
            <Link
              href={`/${trail.author.username}/trails/${trail.slug}`}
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
              onClick={() => setConfirm("publish")}
            >
              {t("publish")}
              <PrimaryArrow />
            </button>
          )}
        </div>
        {status}
      </div>

      <TrailCard
        trail={trail}
        categories={categories}
        missing={[
          ...(published ? [] : blockers),
          ...(toWrite.length > 0
            ? [t("toWriteCount", { count: toWrite.length })]
            : []),
        ]}
        onSave={actions.saveFields}
        onDelete={() => setConfirm("delete")}
      />

      <div className="mt-12">
        <SheetStrips
          trail={trail}
          actions={actions}
          onOpen={(item) => setOpenId(item.id)}
          onAdd={setAdding}
        />
      </div>

      <SheetPanel
        trail={trail}
        item={trail.items.find((i) => i.id === openId)}
        number={order.indexOf(openId ?? "") + 1}
        actions={actions}
        onClose={() => setOpenId(undefined)}
      />
      <AddSheets
        target={adding}
        tabTitle={
          trail.sections.find((s) => s.id === adding)?.title ?? t("loose")
        }
        documents={documents.filter((d) => !inTrail.has(d.id))}
        loading={documentsLoading}
        query={query}
        onQuery={onQuery}
        actions={actions}
        onClose={() => setAdding(undefined)}
      />

      <AlertDialog
        open={!!confirm}
        onOpenChange={(open) => !open && setConfirm(undefined)}
      >
        <AlertDialogContent>
          {confirm && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t(`confirm.${confirm}.title`)}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t(`confirm.${confirm}.body`)}
                </AlertDialogDescription>
              </AlertDialogHeader>
              {confirm === "publish" && toWrite.length > 0 && (
                <div className="text-sm">
                  <p>{t("leftOut")}</p>
                  <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5">
                    {toWrite.map((i) => (
                      <li key={i.id}>{i.document.title}</li>
                    ))}
                  </ul>
                </div>
              )}
              <AlertDialogFooter>
                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setConfirm(undefined);
                    if (confirm === "delete") actions.remove();
                    else actions[confirm]();
                  }}
                >
                  {t(confirm)}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
