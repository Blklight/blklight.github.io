"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import type { UpdateBookRequest } from "@/types/api.types";
import { type BookFull, updateBook } from "../api";
import { ownBookKey } from "../editor/use-book-actions";

export type SaveBook = (patch: UpdateBookRequest) => void;

/**
 * Saves the book's own fields for the whole desk (one per desk): patches
 * gather and go out 800 ms after the last one, a failed patch waits for the
 * next one, and what is still waiting goes out when the desk closes (a reload
 * or closed tab also asks the browser to wait). `discard` drops it all, for a
 * book about to be deleted.
 */
export function useBookSave(
  book: BookFull,
  onSaveState: (state: SaveState) => void,
) {
  const queryClient = useQueryClient();
  const pending = useRef<UpdateBookRequest>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stateRef = useRef(onSaveState);
  stateRef.current = onSaveState;

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const patch = pending.current;
    if (Object.keys(patch).length === 0) return;
    pending.current = {};
    stateRef.current("saving");
    updateBook(book.id, patch)
      .then(() => {
        stateRef.current("saved");
        return queryClient.invalidateQueries({ queryKey: ownBookKey(book.id) });
      })
      .catch(() => {
        pending.current = { ...patch, ...pending.current };
        stateRef.current("error");
      });
  }, [book.id, queryClient]);

  useEffect(() => {
    const leaving = (e: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length === 0) return;
      flush();
      e.preventDefault();
    };
    window.addEventListener("beforeunload", leaving);
    return () => {
      window.removeEventListener("beforeunload", leaving);
      flush();
    };
  }, [flush]);

  const save = useCallback<SaveBook>(
    (patch) => {
      pending.current = { ...pending.current, ...patch };
      stateRef.current("pending");
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 800);
    },
    [flush],
  );
  const discard = useCallback(() => {
    clearTimeout(timer.current);
    pending.current = {};
  }, []);
  return { save, discard };
}
