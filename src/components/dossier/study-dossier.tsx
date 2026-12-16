"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { spineWidth } from "@/components/binding/spine";
import { SignatureBlock } from "@/components/document/signature-block";
import {
  ArticleCard,
  DOC_ABSTRACT,
  DOC_META,
  DOC_TITLE,
} from "@/components/dossier/article-card";
import { BlklightPaper } from "@/components/dossier/blklight-paper";
import { Dossier } from "@/components/dossier/dossier";
import { BodySkeleton } from "@/components/dossier/dossier-focus";
import {
  PANEL_GAP_R,
  PANEL_PAD_X,
  SHEET_BOTTOM,
} from "@/components/dossier/geometry";
import { OpenDocument } from "@/components/dossier/open-document";
import { MarkerToggle } from "@/components/notes/marker-toggle";
import { NotesBoard } from "@/components/notes/notes-board";
import { type NoteGroup, NotesPocket } from "@/components/notes/notes-pocket";
import { ReadingNotes } from "@/components/notes/reading-notes";
import type {
  TrailDossier,
  TrailSheet,
} from "@/features/dossier/trail-adapter";
import type {
  DossierBody,
  DossierSheetData,
  Stamp,
} from "@/features/dossier/types";
import { useNotesStore } from "@/features/notes/store";
import type { Annotation } from "@/features/notes/types";

type Sheet = DossierSheetData<TrailSheet>;
type Author = { username: string; displayName: string | null };

/** `?doc=slug` mirrors the document being read, so a reload opens it again. */
export function setDocParam(slug?: string) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("doc", slug);
  else url.searchParams.delete("doc");
  window.history.replaceState(null, "", url);
}

/** Pocket flap height, as % of the notes area. */
const POCKET_H = 30;

/**
 * A study trail as a dossier, with the reader's notes: margin papers while
 * reading, the pocket at the back of the folder, the board. The same
 * composition for the lab (sample data) and real trails (API); notes come
 * from the notes store, whatever it is connected to.
 */
export function StudyDossier({
  dossier,
  scopeId,
  readIds,
  initialDoc: firstDoc,
  lastIndex,
  defaultAuthor,
  defaultPublishedAt,
  stampOf,
  getBody,
  prefetchBody,
  onRead,
  notesLocked,
}: {
  dossier: TrailDossier;
  /** What the notes belong to (the trail). */
  scopeId: string;
  readIds: ReadonlySet<string>;
  /** Slug of the document to open on arrival (`?doc=`). */
  initialDoc: string | null;
  /** Last document read, to reopen the folder on it; -1 for none. */
  lastIndex: number;
  /** Author for sheets that don't carry their own. */
  defaultAuthor: Author;
  defaultPublishedAt?: string;
  stampOf?: (sheet: Sheet) => Stamp | undefined;
  /** Must return the same promise for the same sheet (cached loader). */
  getBody: (sheet: Sheet) => Promise<DossierBody>;
  prefetchBody: (sheet: Sheet) => void;
  onRead: (sheet: Sheet) => void;
  /** Shown at the back of the folder instead of the notes (e.g. "sign in to take notes"); turns the highlighter off. */
  notesLocked?: ReactNode;
}) {
  const t = useTranslations("trail");
  const tn = useTranslations("notes");
  const [initialDoc, setInitialDoc] = useState(firstDoc);
  const [reveal, setReveal] = useState<{ noteId: string; nonce: number }>();
  const [boardOpen, setBoardOpen] = useState<{ tab?: string }>();
  const allNotes = useNotesStore((s) => s.notes);

  const initialIndex = dossier.sheets.findIndex((s) => s.slug === initialDoc);
  const sectionColor = (id?: string) =>
    dossier.sections.find((s) => s.id === id)?.color;
  const sectionTitle = (id?: string) =>
    dossier.sections.find((s) => s.id === id)?.title;
  const docLabel = (sheet: Sheet) =>
    `${t("doc", { number: String(dossier.sheets.indexOf(sheet) + 1).padStart(2, "0") })} · ${sectionTitle(sheet.sectionId) ?? ""}`;
  const authorOf = (sheet: Sheet) => sheet.data.article.author ?? defaultAuthor;
  const trailNotes = allNotes.filter((n) => n.scopeId === scopeId);
  const sectionOf = (n: Annotation) =>
    n.sectionId ?? dossier.sheets.find((s) => s.id === n.docId)?.sectionId;
  const noteGroups: NoteGroup[] = [
    ...dossier.sections.map((section) => ({
      id: section.id,
      label: section.title,
      color: section.color,
      notes: trailNotes.filter((n) => sectionOf(n) === section.id),
    })),
    {
      id: "_loose",
      label: tn("looseMany"),
      notes: trailNotes.filter((n) => !sectionOf(n)),
    },
  ];

  return (
    <>
      <Dossier
        key={`${scopeId}-${reveal?.nonce ?? 0}`}
        {...dossier}
        spineWidth={spineWidth("trail", dossier.sheets.length)}
        readIds={readIds}
        getBody={getBody}
        initialState={
          initialIndex >= 0
            ? { mode: "focus", index: initialIndex }
            : { mode: "closed", index: Math.max(0, lastIndex) }
        }
        onFocusChange={(sheet) => {
          if (sheet) onRead(sheet);
          setDocParam(sheet?.slug);
        }}
        renderCard={(sheet, ctx) => (
          <ArticleCard
            titleId={ctx.titleId}
            sheet={sheet.data}
            index={ctx.index}
            sectionTitle={sectionTitle(sheet.sectionId)}
            author={authorOf(sheet)}
            read={readIds.has(sheet.id)}
            stamp={stampOf?.(sheet)}
            onOpen={ctx.open}
            onPrefetch={() => prefetchBody(sheet)}
          />
        )}
        renderDocument={(sheet, body) => {
          if (body && typeof body !== "string")
            return <OpenDocument document={body} />;
          const { article, intro } = sheet.data;
          const context = {
            author: authorOf(sheet),
            typeLabel: article.typeLabel ?? "",
          };
          return (
            <BlklightPaper
              as="article"
              context={context}
              contentClassName="p-8 md:p-10"
            >
              <p className={DOC_META}>
                {dossier.cover.code} · {sectionTitle(sheet.sectionId)}
                {article.readingTime !== undefined &&
                  ` · ${t("minutes", { minutes: article.readingTime })}`}
              </p>
              <h1 className={DOC_TITLE}>{sheet.title}</h1>
              {intro && <p className={DOC_ABSTRACT}>{intro}</p>}
              <div className="mb-6 h-px bg-foreground/20" />
              {body === undefined ? (
                <BodySkeleton sheet={sheet} />
              ) : (
                <div
                  lang="pt-BR"
                  className="doc-prose font-serif"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: lab mock HTML, authored in mock.ts
                  dangerouslySetInnerHTML={{ __html: body }}
                />
              )}
              <div className="mt-12">
                <SignatureBlock
                  context={{
                    ...context,
                    publishedAt: article.publishedAt ?? defaultPublishedAt,
                  }}
                />
              </div>
            </BlklightPaper>
          );
        }}
        renderActions={
          notesLocked
            ? undefined
            : (sheet) => <MarkerToggle color={sectionColor(sheet.sectionId)} />
        }
        renderAside={
          notesLocked
            ? undefined
            : (sheet, root) => (
                <ReadingNotes
                  key={sheet.id}
                  root={root}
                  scopeId={scopeId}
                  docId={sheet.id}
                  color={sectionColor(sheet.sectionId)}
                  label={docLabel(sheet)}
                  revealId={reveal?.noteId}
                />
              )
        }
        renderNotes={() => (
          <div className="relative h-full">
            <p className="absolute top-2 left-0 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[oklch(0.92_0.012_85)] opacity-60">
              {t("backOfFolder", { code: dossier.cover.code })}
            </p>
            {notesLocked ? (
              <div className="absolute inset-x-0 top-10 max-w-72 font-mono text-xs uppercase leading-relaxed tracking-widest text-[oklch(0.92_0.012_85)]">
                {notesLocked}
              </div>
            ) : (
              <NotesPocket
                pileTop={`calc(${100 - POCKET_H}% + ${SHEET_BOTTOM - 48}px)`}
                groups={noteGroups}
                onOpenBoard={(id) =>
                  setBoardOpen({ tab: id === "_loose" ? "" : id })
                }
              />
            )}
            <div
              aria-hidden
              className="dossier-board pointer-events-none absolute shadow-[0_-8px_18px_rgb(0_0_0/0.4)] [clip-path:polygon(0_8%,50%_0,100%_8%,100%_100%,0_100%)]"
              style={{
                left: -PANEL_PAD_X,
                right: -PANEL_GAP_R,
                bottom: -SHEET_BOTTOM,
                height: `${POCKET_H}%`,
              }}
            />
            <p className="dossier-emboss absolute bottom-6 left-0 font-mono text-xs uppercase tracking-[0.3em] text-[oklch(0.92_0.012_85)] opacity-70">
              {t("pocket")}
            </p>
          </div>
        )}
      />
      {boardOpen && (
        <NotesBoard
          title={t("board", { code: dossier.cover.code })}
          scopeId={scopeId}
          groups={noteGroups}
          tabs={dossier.sections}
          initialTab={boardOpen.tab}
          tabOf={(n) => sectionOf(n) ?? ""}
          labelOf={(n) => {
            const sheet = dossier.sheets.find((s) => s.id === n.docId);
            return sheet
              ? docLabel(sheet)
              : (sectionTitle(n.sectionId) ?? tn("loose"));
          }}
          onOpenDoc={(n) => {
            const sheet = dossier.sheets.find((s) => s.id === n.docId);
            if (!sheet) return;
            setBoardOpen(undefined);
            setInitialDoc(sheet.slug);
            setReveal((r) => ({ noteId: n.id, nonce: (r?.nonce ?? 0) + 1 }));
          }}
          onClose={() => setBoardOpen(undefined)}
        />
      )}
    </>
  );
}
