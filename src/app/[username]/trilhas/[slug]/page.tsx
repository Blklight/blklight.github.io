"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { StudyDossier } from "@/components/dossier/study-dossier";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import {
  createTrailNote,
  deleteNote,
  getDocumentHtml,
  getTrail,
  listTrailNotes,
  markChapterRead,
  type TrailBook,
  updateNote,
} from "@/features/dossier/api";
import { trailToView } from "@/features/dossier/book-adapter";
import { createRemoteSync } from "@/features/notes/remote";
import { useNotesStore } from "@/features/notes/store";
import { useAuthStore } from "@/store/useAuthStore";

export default function TrailRoute() {
  return (
    // Navbar and the trail read the URL: both stay inside Suspense (cacheComponents).
    <Suspense>
      <Navbar />
      <TrailLoader />
    </Suspense>
  );
}

/** Signed in, once the persisted session has loaded; null while it is still unknown. */
function useSignedIn(): boolean | null {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) setReady(true);
    else return useAuthStore.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready ? isAuthenticated : null;
}

function TrailLoader() {
  const t = useTranslations("trail");
  const { username, slug } = useParams<{ username: string; slug: string }>();
  const signedIn = useSignedIn();
  // Keyed by session: signing in refetches it with the reader's progress.
  const trail = useQuery({
    queryKey: ["trail", username, slug, signedIn],
    queryFn: () => getTrail(username, slug),
    enabled: signedIn !== null,
    retry: false,
  });
  const bookId = trail.data?.id;
  // Loaded once: a refetch would overwrite notes still waiting to be saved.
  const notes = useQuery({
    queryKey: ["trail-notes", bookId],
    queryFn: () => listTrailNotes(bookId as string),
    enabled: !!bookId && signedIn === true,
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnWindowFocus: false,
  });
  const connect = useNotesStore((s) => s.connect);
  const disconnect = useNotesStore((s) => s.disconnect);
  const [connected, setConnected] = useState(false);
  const noteError = t("noteError");

  useEffect(() => {
    if (!bookId || !notes.data) return;
    connect(
      notes.data,
      createRemoteSync({
        create: (note) => createTrailNote(bookId, note),
        update: (id, patch) => updateNote(id, patch).then(() => {}),
        remove: (id) => deleteNote(id).then(() => {}),
        onError: () => toast.error(noteError),
      }),
    );
    setConnected(true);
    return () => {
      disconnect();
      setConnected(false);
    };
  }, [bookId, notes.data, connect, disconnect, noteError]);

  if (trail.isError || notes.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/feed" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!trail.data || (signedIn && !connected)) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  return <Trail book={trail.data} signedIn={!!signedIn} />;
}

function Trail({ book, signedIn }: { book: TrailBook; signedIn: boolean }) {
  const t = useTranslations("trail");
  const tk = useTranslations("kinds");
  const searchParams = useSearchParams();
  const [view] = useState(() =>
    trailToView(book, {
      status: t("status"),
      subtitle: (count) => t("subtitle", { count }),
      typeLabel: (type) => tk(`${typeKey(type)}.label`),
    }),
  );
  const [readIds, setReadIds] = useState(view.readIds);
  const bodies = useRef(new Map<string, Promise<string>>());

  const bodyOf = (sheet: (typeof view.sheets)[number]) => {
    let body = bodies.current.get(sheet.id);
    if (!body) {
      const author =
        sheet.data.article.author?.username ?? book.author.username;
      body = getDocumentHtml(author, sheet.slug);
      // A failed load can be retried by opening the document again.
      body.catch(() => bodies.current.delete(sheet.id));
      bodies.current.set(sheet.id, body);
    }
    return body;
  };

  return (
    <StudyDossier
      dossier={view}
      scopeId={book.id}
      readIds={readIds}
      initialDoc={searchParams.get("doc")}
      lastIndex={view.lastIndex}
      defaultAuthor={book.author}
      getBody={bodyOf}
      prefetchBody={(sheet) => {
        bodyOf(sheet).catch(() => {});
      }}
      notesLocked={
        signedIn ? undefined : (
          <>
            {t("signInToAnnotate")}{" "}
            <Link
              href="/auth"
              className="underline underline-offset-4 hover:opacity-80"
            >
              {t("signIn")}
            </Link>
          </>
        )
      }
      onRead={(sheet) => {
        const chapterId = view.chapterOf.get(sheet.id);
        if (!chapterId || !signedIn) return;
        setReadIds((ids) =>
          ids.has(sheet.id) ? ids : new Set(ids).add(sheet.id),
        );
        markChapterRead(book.id, chapterId).catch(() => {});
      }}
    />
  );
}
