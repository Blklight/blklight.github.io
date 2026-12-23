"use client";

import { useQuery } from "@tanstack/react-query";
import {
  type RefObject,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";
import { useCommandEntries } from "@/components/command-entries";
import { useHasApp } from "@/features/apps/queries";
import { getPublicFeed } from "@/features/documents/api";
import { usePageSearch } from "@/features/notebook/queries";
import { useAuthStore } from "@/store/useAuthStore";

/** What the search finds and which row is marked, shared by the navbar bar and the phone screen. */
export function useCommandSearch({
  open,
  rootRef,
  onClose,
}: {
  open: boolean;
  rootRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim());
  const close = () => {
    setQuery("");
    onClose();
  };

  const docs = useQuery({
    queryKey: ["command-menu", "feed", q],
    queryFn: () => getPublicFeed({ q, limit: 6 }),
    enabled: open && q.length >= 2,
    staleTime: 30_000,
  });

  const hasNotebook =
    useHasApp("notebook", isAuthenticated) === true && isAuthenticated;
  const notebook = usePageSearch(q, open && hasNotebook);
  const pages = (notebook.searching && notebook.data) || [];
  const entries = useCommandEntries({ hasNotebook, close });

  // cmdk picks the marked row before server results arrive, leaving none or a random one:
  // keep it on the first row until the person moves it.
  const [marked, setMarked] = useState("");
  const movedFor = useRef<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the rows change with the results
  useEffect(() => {
    if (!open || movedFor.current === q) return;
    const frame = requestAnimationFrame(() => {
      const first = rootRef.current?.querySelector<HTMLElement>("[cmdk-item]");
      setMarked(first?.dataset.value ?? "");
    });
    return () => cancelAnimationFrame(frame);
  }, [open, q, docs.data, notebook.data]);

  const keepMark = () => {
    movedFor.current = q;
  };

  return {
    query,
    setQuery,
    q,
    docs,
    pages,
    entries,
    hasNotebook,
    marked,
    setMarked,
    keepMark,
    close,
  };
}

export type CommandSearch = ReturnType<typeof useCommandSearch>;
