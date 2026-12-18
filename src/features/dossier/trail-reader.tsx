"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { StudyDossier } from "@/components/dossier/study-dossier";
import { typeKey } from "@/components/feed/cards/card-theme";
import { getTrailDocument, markItemRead, type TrailFull } from "./api";
import { trailToView } from "./trail-view";
import type { DossierBody } from "./types";

/**
 * A trail as the dossier. Signed-in readers get notes and progress; anonymous
 * ones and the author's preview get the folder and the documents only.
 */
export function TrailReader({
  trail,
  signedIn,
  preview,
}: {
  trail: TrailFull;
  signedIn: boolean;
  /** The author's draft preview: no notes, no progress. */
  preview?: boolean;
}) {
  const t = useTranslations("trail");
  const tk = useTranslations("kinds");
  const searchParams = useSearchParams();
  const [view] = useState(() =>
    trailToView(trail, {
      status: t("status"),
      subtitle: (count) => t("subtitle", { count }),
      typeLabel: (type) => tk(`${typeKey(type)}.label`),
      stamp: (stamp) => t(`stamps.${stamp}`),
    }),
  );
  const [readIds, setReadIds] = useState(view.readIds);
  const bodies = useRef(new Map<string, Promise<DossierBody>>());

  const bodyOf = (sheet: (typeof view.sheets)[number]) => {
    let body = bodies.current.get(sheet.id);
    if (!body) {
      const author =
        sheet.data.article.author?.username ?? trail.author.username;
      body = getTrailDocument(author, sheet.slug);
      // A failed load can be retried by opening the document again.
      body.catch(() => bodies.current.delete(sheet.id));
      bodies.current.set(sheet.id, body);
    }
    return body;
  };

  return (
    <StudyDossier
      dossier={view}
      scopeId={trail.id}
      readIds={readIds}
      stampOf={(sheet) => view.stamps.get(sheet.id)}
      initialDoc={searchParams.get("doc")}
      lastIndex={view.lastIndex}
      defaultAuthor={trail.author}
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
        const itemId = view.itemOf.get(sheet.id);
        if (!itemId || !signedIn || preview) return;
        setReadIds((ids) =>
          ids.has(sheet.id) ? ids : new Set(ids).add(sheet.id),
        );
        markItemRead(trail.id, itemId).catch(() => {});
      }}
    />
  );
}
