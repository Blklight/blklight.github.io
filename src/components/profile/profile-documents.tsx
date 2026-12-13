"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { BentoGrid, useColumns } from "@/components/bento/bento-grid";
import { FEED_CARDS } from "@/components/feed/cards/feed-card-registry";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toBentoItems } from "@/features/documents/to-bento-item";
import {
  PROFILE_DOCS_PARAMS,
  useAuthorDocuments,
} from "@/features/profile/queries";
import { cn } from "@/lib/utils";
import type { DocumentType } from "@/types/api.types";

const TYPES = ["article", "tutorial", "project"] as const;

/** The author's published documents, filterable by type. */
export function ProfileDocuments({ username }: { username: string }) {
  const t = useTranslations("profile");
  const tc = useTranslations("common");
  const tk = useTranslations("kinds");
  const [type, setType] = useState<DocumentType | undefined>();
  const { data, isPending, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useAuthorDocuments(username, { ...PROFILE_DOCS_PARAMS, type });

  const items = useMemo(() => {
    const seen = new Set<string>();
    return (data?.pages.flatMap((page) => page.items) ?? []).filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [data]);
  const total = data?.pages[0]?.total ?? 0;
  const bentoItems = useMemo(() => toBentoItems(items), [items]);
  const viewportCols = useColumns();
  // The side rail takes about one column of the viewport from lg up.
  const columns =
    viewportCols >= 3 ? viewportCols - 1 : viewportCols || undefined;

  const filter = (value: DocumentType | undefined, label: string) => (
    <button
      key={value ?? "all"}
      type="button"
      aria-pressed={type === value}
      onClick={() => setType(value)}
      className={cn(
        "h-8 cursor-pointer border px-3 font-mono text-xs uppercase tracking-wider outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground",
        type === value
          ? "border-foreground bg-foreground text-background"
          : "border-border hover:border-foreground",
      )}
    >
      {label}
    </button>
  );

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        {filter(undefined, t("allTypes"))}
        {TYPES.map((kind) => filter(kind, tk(`${kind}.label`)))}
        {!isPending && items.length > 0 && (
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {tc("docsCount", { shown: items.length, total })}
          </span>
        )}
      </div>

      {isPending ? (
        <div
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          aria-busy="true"
        >
          <span className="sr-only">{tc("loadingDocs")}</span>
          {["a", "b", "c"].map((key) => (
            <div
              key={key}
              className="flex flex-col gap-3 border border-border/60 p-6"
            >
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="size-4" aria-hidden />
          {t("noDocs")}
        </p>
      ) : (
        <>
          <BentoGrid items={bentoItems} cards={FEED_CARDS} columns={columns} />
          <div className="flex justify-center">
            {hasNextPage ? (
              <Button
                variant="outline"
                className="rounded-xs"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? tc("loading") : tc("loadMore")}
              </Button>
            ) : (
              <p className="font-mono text-xs text-muted-foreground">
                {tc("reachedEnd")}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
