"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { DocumentPaper } from "@/components/document/document-paper";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { typeHex, typeKey } from "@/components/feed/cards/card-theme";
import {
  useContentVersion,
  useTextHighlights,
} from "@/components/notes/use-text-highlights";
import { PollScope } from "@/components/polls/poll-block";
import { ClientDocumentParts } from "@/components/reader/client-code";
import { PracticeBlock } from "@/components/tutorial/practice-entry";
import { WithExercises } from "@/components/tutorial/with-exercises";
import {
  deriveReadDesign,
  documentParts,
  exercisesPlaced,
} from "@/features/documents/document-read";
import { getDocumentRef } from "@/features/notebook/api";
import type { SourceAttrs } from "@/features/notebook/source-node";
import { rangeFromQuote } from "@/features/notes/anchor";
import type { Annotation } from "@/features/notes/types";
import { apiClient, unwrap } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { ApiResponse, DocumentFull } from "@/types/api.types";
import { TypeChip } from "./type-chip";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** By id first: the address saved with the source may have changed since. */
async function getDocument(documentId: string) {
  const { username, slug } = await getDocumentRef(documentId);
  return apiClient
    .get<ApiResponse<DocumentFull>>(
      `/api/v1/documents/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap)
    .then((doc) => ({ ...doc, username, slug }));
}

/**
 * A platform document opened beside the notebook: its own paper (the reader page's) on the reader desk, so the
 * second column reads as somewhere else. Scrolled to the filed passage, marked in the type's ink.
 */
export function SideReader({
  source,
  onClose,
}: {
  source: SourceAttrs;
  onClose: () => void;
}) {
  const t = useTranslations("notebook.source");
  const tk = useTranslations("kinds");
  const doc = useQuery({
    queryKey: ["public-document", source.documentId],
    queryFn: () => getDocument(source.documentId),
  });
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const version = useContentVersion(root);
  const anchor = useMemo(
    () => ({
      exact: source.quote,
      prefix: source.prefix,
      suffix: source.suffix,
    }),
    [source.quote, source.prefix, source.suffix],
  );
  const marks = useMemo<Annotation[]>(
    () => [
      {
        id: "source",
        scopeId: "notebook",
        anchor,
        text: "",
        color: typeHex(source.typeName),
        createdAt: "",
        updatedAt: "",
      },
    ],
    [anchor, source.typeName],
  );
  useTextHighlights(root, marks, version);
  const [lost, setLost] = useState(false);
  /** The reader moved on their own: the passage stops pulling them back. */
  const moved = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: retry when the body renders
  useEffect(() => {
    const scroller = root?.closest<HTMLElement>("[data-reader-scroll]");
    if (!root || !scroller || !doc.data) return;
    const toPassage = () => {
      const range = rangeFromQuote(root, anchor);
      setLost(!range);
      if (!range || moved.current) return;
      const top =
        range.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
      scroller.scrollTo({
        top: scroller.scrollTop + top - scroller.clientHeight / 3,
        behavior: "smooth",
      });
    };
    const stop = () => {
      moved.current = true;
    };
    toPassage();
    // The cover and images above the passage push it down as they load.
    const observer = new ResizeObserver(toPassage);
    observer.observe(root.closest("article") ?? root);
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const event of events)
      scroller.addEventListener(event, stop, { passive: true });
    return () => {
      observer.disconnect();
      for (const event of events) scroller.removeEventListener(event, stop);
    };
  }, [root, doc.data, version, anchor]);

  const design = doc.data ? deriveReadDesign(doc.data) : null;
  const parts = useMemo(() => documentParts(doc.data?.content), [doc.data]);
  const pathname = usePathname();
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [practicing, setPracticing] = useState(false);

  return (
    <section
      aria-label={t("readingLabel", { title: source.title })}
      className="relative h-full"
    >
      <div
        inert={practicing}
        // isolate: the paper's own layers must stay under the exercises laid over it.
        className="reader-desk isolate flex h-full flex-col rounded-2xl border border-foreground/15"
      >
        <header className="flex items-center justify-between gap-3 border-b border-foreground/15 px-4 py-2.5">
          <span
            className={cn(
              LABEL,
              "flex min-w-0 items-center gap-2 text-muted-foreground",
            )}
          >
            <TypeChip typeName={source.typeName} />
            <span className="truncate normal-case tracking-normal">
              {t("reading")}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Link
              href={`/${doc.data?.username ?? source.username}/${doc.data?.slug ?? source.slug}`}
              className={cn(
                LABEL,
                "inline-flex h-7 items-center gap-1 rounded-xs px-2 hover:bg-foreground/10",
              )}
            >
              {t("openPage")}
              <ArrowUpRight aria-hidden className="size-3" />
            </Link>
            <button
              type="button"
              aria-label={t("close")}
              onClick={onClose}
              className="grid size-7 place-items-center rounded-xs hover:bg-foreground/10"
            >
              <X className="size-4" />
            </button>
          </span>
        </header>
        {lost && (
          <p
            className={cn(
              LABEL,
              "border-b border-foreground/15 px-4 py-2 text-muted-foreground",
            )}
          >
            {t("lost")}
          </p>
        )}
        <div
          data-reader-scroll
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"
        >
          {doc.isPending ? (
            <output
              aria-label={t("loading")}
              className="mx-auto mt-12 block size-6 animate-spin border-2 border-foreground border-t-transparent"
            />
          ) : doc.isError || !doc.data || !design ? (
            <p className={cn(LABEL, "mt-12 text-center text-muted-foreground")}>
              {t("error")}
            </p>
          ) : (
            <div className="mx-auto max-w-[48rem]">
              <WithExercises
                document={doc.data}
                path={pathname}
                slot={slot}
                onOpenChange={setPracticing}
              >
                <DocumentPaper
                  document={doc.data}
                  design={design}
                  typeLabel={tk(`${typeKey(doc.data.typeName)}.label`)}
                  titleAs="h2"
                  topics={
                    !exercisesPlaced(parts, doc.data.exercises) && (
                      <PracticeBlock exerciseId={null} />
                    )
                  }
                  meta={
                    <p
                      className={cn(LABEL, "mb-4 text-muted-foreground")}
                      style={{ color: design.paperColors?.muted || undefined }}
                    >
                      {source.author}
                    </p>
                  }
                >
                  <div
                    ref={setRoot}
                    lang="pt-BR"
                    className={cn(design.fontClass, "doc-prose")}
                    style={getPaperProseStyle(design.paperColors)}
                  >
                    <PollScope documentId={doc.data.id} path={pathname}>
                      <ClientDocumentParts parts={parts} />
                    </PollScope>
                  </div>
                </DocumentPaper>
              </WithExercises>
            </div>
          )}
        </div>
      </div>
      {/* Over the text, which stays laid out: hidden, it would lose its scroll. */}
      <div
        ref={setSlot}
        className={practicing ? "absolute inset-0" : "hidden"}
      />
    </section>
  );
}
