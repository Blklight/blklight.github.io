"use client";

import { type ReactNode, useState } from "react";
import { useRemoteNotes } from "@/features/dossier/use-remote-notes";
import { useSignedIn } from "@/hooks/use-signed-in";
import { MarkerToggle } from "./marker-toggle";
import { ReadingNotes } from "./reading-notes";

/**
 * A document read on its own, with the reader's notes: the highlighter above
 * it and the margin papers to its right, as in the dossier's reading view.
 * Anonymous readers get the document alone.
 *
 * Wide screens: the header sits over the paper; the side columns start at the
 * paper's top edge and hug its sides (contents on the left, actions on the right).
 */
export function ArticleReader({
  documentId,
  color,
  header,
  aside,
  actions,
  after,
  children,
}: {
  documentId: string;
  /** Marker and note color (the document type's accent). */
  color?: string;
  /** Platform context above the paper, kept out of the highlightable text. */
  header?: ReactNode;
  /** Left column on wide screens (the table of contents). */
  aside?: ReactNode;
  /** Reader actions: right column on wide screens, a row under the paper otherwise. */
  actions?: ReactNode;
  /** Below the paper (the author block). */
  after?: ReactNode;
  /** The rendered document (a server component). */
  children: ReactNode;
}) {
  const signedIn = useSignedIn();
  const notes = useRemoteNotes(signedIn ? { documentId } : null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] lg:gap-x-8">
      <div className="min-w-0 px-4 md:px-6 lg:col-start-2 lg:px-0">
        {header}
      </div>

      <div className="hidden lg:col-start-1 lg:row-start-2 lg:block">
        <div className="sticky top-20 flex justify-end">{aside}</div>
      </div>

      <div className="min-w-0 px-4 md:px-6 lg:col-start-2 lg:row-start-2 lg:px-0">
        {notes.ready && (
          <div className="sticky top-14 z-20 flex justify-end pb-3 lg:hidden">
            <MarkerToggle color={color} />
          </div>
        )}
        <div ref={setRoot}>{children}</div>
        <div className="mt-4 lg:hidden">{actions}</div>
        {after}
      </div>

      <div className="relative min-w-0 lg:col-start-3 lg:row-start-2">
        <div className="sticky top-20 z-30 hidden w-max flex-col items-stretch gap-1.5 lg:flex [&>div]:flex-col">
          {actions}
          {notes.ready && <MarkerToggle color={color} />}
        </div>
        {notes.ready && (
          <ReadingNotes
            root={root}
            scopeId={documentId}
            docId={documentId}
            color={color}
          />
        )}
      </div>
    </div>
  );
}
