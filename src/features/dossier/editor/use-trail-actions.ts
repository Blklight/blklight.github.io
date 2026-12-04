"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { getOwnTrail, reorderTrail, type TrailFull } from "../api";
import { flattenOrder, groupItems } from "../trail-order";

export const ownTrailKey = (id: string) => ["own-trail", id] as const;

/**
 * Runs an edit, then reloads the trail and keeps its reading order grouped
 * by tab (the API appends new items at the end). Errors are announced.
 */
export function useTrailActions(
  trail: TrailFull,
  announce: (text: string, tone?: "ok" | "error") => void,
) {
  const queryClient = useQueryClient();
  const t = useTranslations("trailEditor");
  return useCallback(
    async (edit: () => Promise<unknown>) => {
      try {
        await edit();
        const fresh = await getOwnTrail(trail.id);
        const want = flattenOrder(groupItems(fresh.sections, fresh.items));
        const have = [...fresh.items]
          .sort((a, b) => a.position - b.position)
          .map((c) => c.id);
        const next =
          want.join() === have.join()
            ? fresh
            : await reorderTrail(trail.id, want).then(() =>
                getOwnTrail(trail.id),
              );
        queryClient.setQueryData(ownTrailKey(trail.id), next);
      } catch {
        announce(t("saveError"), "error");
        await queryClient.invalidateQueries({
          queryKey: ownTrailKey(trail.id),
        });
      }
    },
    [trail.id, queryClient, announce, t],
  );
}
