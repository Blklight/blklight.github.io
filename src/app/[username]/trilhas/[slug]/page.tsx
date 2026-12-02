"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense, useRef, useState } from "react";
import { StudyDossier } from "@/components/dossier/study-dossier";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import {
  getDocumentHtml,
  getTrail,
  markChapterRead,
  type TrailBook,
} from "@/features/dossier/api";
import { trailToView } from "@/features/dossier/book-adapter";
import { useRemoteNotes } from "@/features/dossier/use-remote-notes";
import { useSignedIn } from "@/hooks/use-signed-in";

export default function TrailRoute() {
  return (
    // Navbar and the trail read the URL: both stay inside Suspense (cacheComponents).
    <Suspense>
      <Navbar />
      <TrailLoader />
    </Suspense>
  );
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
  const notes = useRemoteNotes(bookId && signedIn ? { bookId } : null);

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
  if (!trail.data || (signedIn && !notes.ready)) {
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
