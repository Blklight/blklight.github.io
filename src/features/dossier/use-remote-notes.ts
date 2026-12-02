"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createRemoteSync } from "@/features/notes/remote";
import { useNotesStore } from "@/features/notes/store";
import {
  createNote,
  deleteNote,
  listNotes,
  type NoteScope,
  updateNote,
} from "./api";

/**
 * Loads the reader's notes in a scope into the notes store and mirrors every
 * change back to the API, while mounted. `scope` null means no session (or not
 * known yet): nothing is loaded and the store stays empty.
 */
export function useRemoteNotes(scope: NoteScope | null) {
  const t = useTranslations("notes");
  const key = scope ? Object.values(scope)[0] : null;
  // Loaded once: a refetch would overwrite notes still waiting to be saved.
  const notes = useQuery({
    queryKey: ["notes", scope],
    queryFn: () => listNotes(scope as NoteScope),
    enabled: !!scope,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });
  const connect = useNotesStore((s) => s.connect);
  const disconnect = useNotesStore((s) => s.disconnect);
  const [connected, setConnected] = useState(false);
  const saveError = t("saveError");

  // biome-ignore lint/correctness/useExhaustiveDependencies: `scope` is a fresh object per render; `key` is its identity
  useEffect(() => {
    if (!scope || !notes.data) return;
    connect(
      notes.data,
      createRemoteSync({
        create: (note) => createNote(scope, note),
        update: (id, patch) => updateNote(id, patch).then(() => {}),
        remove: (id) => deleteNote(id).then(() => {}),
        onError: () => toast.error(saveError),
      }),
    );
    setConnected(true);
    return () => {
      disconnect();
      setConnected(false);
    };
  }, [key, notes.data, connect, disconnect, saveError]);

  return { ready: connected, isError: notes.isError };
}
