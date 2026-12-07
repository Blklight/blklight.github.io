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
 */
export function ArticleReader({
  documentId,
  color,
  header,
  aside,
  children,
}: {
  documentId: string;
  /** Marker and note color (the document type's accent). */
  color?: string;
  /** Platform context above the paper, kept out of the highlightable text. */
  header?: ReactNode;
  /** Left column on wide screens (the table of contents). */
  aside?: ReactNode;
  /** The rendered document (a server component). */
  children: ReactNode;
}) {
  const signedIn = useSignedIn();
  const notes = useRemoteNotes(signedIn ? { documentId } : null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] lg:gap-8">
      <div className="hidden lg:block">{aside}</div>
      <div className="min-w-0 px-4 md:px-6 lg:px-0">
        {notes.ready && (
          <div className="sticky top-14 z-20 flex justify-end pb-3">
            <MarkerToggle color={color} />
          </div>
        )}
        {header}
        <div ref={setRoot}>{children}</div>
      </div>
      <div className="relative min-w-0">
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
