"use client";

import { type ReactNode, useState } from "react";
import { SendToNotebook } from "@/components/notebook/send-to-notebook";
import { useHasApp } from "@/features/apps/queries";
import { useRemoteNotes } from "@/features/dossier/use-remote-notes";
import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";
import { MarkerToggle } from "./marker-toggle";
import { ReadingNotes } from "./reading-notes";

/** The paper beside `side`: centered in what is left, never wider than when read alone. */
const PAPER_BESIDE = "lg:col-start-1 lg:mx-auto lg:w-full lg:max-w-[48rem]";

/**
 * A document read on its own, with the reader's notes: the highlighter above
 * it and the margin papers to its right, as in the dossier's reading view.
 * Anonymous readers get the document alone.
 *
 * Wide screens: the header sits over the paper, the actions row above it
 * scrolls away while the marker stays pinned; the side columns start at the
 * paper's top edge and hug its sides (contents on the left, margin notes on
 * the right).
 */
export function ArticleReader({
  documentId,
  source,
  color,
  header,
  aside,
  actions,
  after,
  side,
  children,
}: {
  documentId: string;
  /** Where the document lives, for filing passages in the notebook. */
  source?: { username: string; slug: string; title: string };
  /** Marker and note color (the document type's accent). */
  color?: string;
  /** Platform context above the paper, kept out of the highlightable text. */
  header?: ReactNode;
  /** Left column on wide screens (the table of contents). */
  aside?: ReactNode;
  /** Reader actions: a row over the paper that scrolls away (the marker stays pinned). */
  actions?: ReactNode;
  /** Below the paper (the author block). */
  after?: ReactNode;
  /**
   * Something to work on beside the text (a tutorial's exercises). While there, it takes the place of both side
   * columns on wide screens and covers the page on narrow ones.
   */
  side?: ReactNode;
  /** The rendered document (a server component). */
  children: ReactNode;
}) {
  const signedIn = useSignedIn();
  const hasNotebook = useHasApp("notebook", signedIn === true);
  const notes = useRemoteNotes(signedIn ? { documentId } : null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  return (
    <div
      className={cn(
        "lg:grid",
        side
          ? "lg:grid-cols-[minmax(0,1fr)_min(36rem,44%)] lg:gap-x-6 lg:px-6"
          : "lg:grid-cols-[minmax(0,1fr)_48rem_minmax(0,1fr)] lg:gap-x-8",
      )}
    >
      <div
        className={cn(
          "min-w-0 px-4 md:px-6 lg:px-0",
          side ? PAPER_BESIDE : "lg:col-start-2",
        )}
      >
        {header}
      </div>

      {/* pt-12 = the action bar's height, so the side columns start at the paper's top edge. */}
      <div
        className={cn(
          "hidden lg:col-start-1 lg:row-start-2 lg:pt-12",
          !side && "xl:block",
        )}
      >
        <div className="sticky top-20 flex justify-end pl-4">{aside}</div>
      </div>

      <div
        className={cn(
          "min-w-0 px-4 md:px-6 lg:row-start-2 lg:px-0",
          side ? PAPER_BESIDE : "lg:col-start-2",
        )}
      >
        {/* h-0: only the marker follows the scroll; the actions row stays above the paper. */}
        <div className="sticky top-14 z-20 flex h-0 items-start justify-end">
          {notes.ready && <MarkerToggle color={color} />}
        </div>
        <div className="pb-3 pr-16 sm:pr-36">{actions}</div>
        <div ref={setRoot}>{children}</div>
        {signedIn && hasNotebook && source && (
          <SendToNotebook root={root} {...source} />
        )}
        {after}
      </div>

      <div
        className={cn(
          "relative min-w-0 lg:col-start-3 lg:row-start-2 lg:pt-12",
          side && "hidden",
        )}
      >
        {notes.ready && (
          <ReadingNotes
            root={root}
            scopeId={documentId}
            docId={documentId}
            color={color}
          />
        )}
      </div>

      {side && (
        <div className="fixed inset-0 z-[110] bg-background p-3 lg:sticky lg:inset-auto lg:top-16 lg:z-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100svh-7.5rem)] lg:bg-transparent lg:p-0">
          {side}
        </div>
      )}
    </div>
  );
}
