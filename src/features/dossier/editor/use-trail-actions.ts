"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { getOwnTrail, reorderTrail, type TrailBook } from "../api";
import { flattenOrder, groupChapters } from "../trail-order";

export const ownTrailKey = (id: string) => ["own-trail", id] as const;

/**
 * Runs an edit, then reloads the trail and keeps its reading order grouped
 * by tab (the API appends new chapters at the end). Errors are announced.
 */
export function useTrailActions(
  book: TrailBook,
  announce: (text: string, tone?: "ok" | "error") => void,
) {
  const queryClient = useQueryClient();
  const t = useTranslations("trailEditor");
  return useCallback(
    async (edit: () => Promise<unknown>) => {
      try {
        await edit();
        const fresh = await getOwnTrail(book.id);
        const want = flattenOrder(
          groupChapters(fresh.sections, fresh.chapters),
        );
        const have = [...fresh.chapters]
          .sort((a, b) => a.position - b.position)
          .map((c) => c.id);
        const next =
          want.join() === have.join()
            ? fresh
            : await reorderTrail(book.id, want).then(() =>
                getOwnTrail(book.id),
              );
        queryClient.setQueryData(ownTrailKey(book.id), next);
      } catch {
        announce(t("saveError"), "error");
        await queryClient.invalidateQueries({ queryKey: ownTrailKey(book.id) });
      }
    },
    [book.id, queryClient, announce, t],
  );
}
