"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { StudyDossier } from "@/components/dossier/study-dossier";
import { typeKey } from "@/components/feed/cards/card-theme";
import { getDocumentHtml, markChapterRead, type TrailBook } from "./api";
import { trailToView } from "./book-adapter";

/**
 * A trail as the dossier. Signed-in readers get notes and progress; anonymous
 * ones and the author's preview get the folder and the documents only.
 */
export function TrailReader({
  book,
  signedIn,
  preview,
}: {
  book: TrailBook;
  signedIn: boolean;
  /** The author's draft preview: no notes, no progress. */
  preview?: boolean;
}) {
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
        preview ? (
          t("previewNotes")
        ) : signedIn ? undefined : (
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
        if (!chapterId || !signedIn || preview) return;
        setReadIds((ids) =>
          ids.has(sheet.id) ? ids : new Set(ids).add(sheet.id),
        );
        markChapterRead(book.id, chapterId).catch(() => {});
      }}
    />
  );
}
