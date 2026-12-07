"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { getOwnBook } from "../api";

export const ownBookKey = (id: string) => ["own-book", id] as const;

/** Runs an edit, then reloads the book. Errors are announced. */
export function useBookActions(
  bookId: string,
  announce: (text: string, tone?: "ok" | "error") => void,
) {
  const queryClient = useQueryClient();
  const t = useTranslations("bookEditor");
  return useCallback(
    async (edit: () => Promise<unknown>) => {
      try {
        await edit();
        queryClient.setQueryData(ownBookKey(bookId), await getOwnBook(bookId));
      } catch {
        announce(t("saveError"), "error");
        await queryClient.invalidateQueries({ queryKey: ownBookKey(bookId) });
      }
    },
    [bookId, queryClient, announce, t],
  );
}
