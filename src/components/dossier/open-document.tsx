"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { use } from "react";
import { DocumentPaper } from "@/components/document/document-paper";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { typeKey } from "@/components/feed/cards/card-theme";
import { PollScope } from "@/components/polls/poll-block";
import { ClientDocumentParts } from "@/components/reader/client-code";
import {
  ReadingMeta,
  ReadingTopics,
} from "@/components/reader/reading-context";
import { PracticeBlock } from "@/components/tutorial/practice-entry";
import { WithExercises } from "@/components/tutorial/with-exercises";
import {
  deriveReadDesign,
  documentParts,
  exercisesPlaced,
} from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";
import { BesideContext } from "./dossier-focus";

/** A trail's document, open: the same paper, design and text as its public page. */
export function OpenDocument({ document }: { document: DocumentFull }) {
  const tk = useTranslations("kinds");
  const pathname = usePathname();
  const { slot, setOpen } = use(BesideContext);
  const design = deriveReadDesign(document);
  const { paperColors, fontClass } = design;
  const parts = documentParts(document.content);
  const path = `${pathname}?doc=${encodeURIComponent(document.slug)}`;
  return (
    <WithExercises
      document={document}
      path={path}
      slot={slot}
      onOpenChange={setOpen}
    >
      <DocumentPaper
        document={document}
        design={design}
        typeLabel={tk(`${typeKey(document.typeName)}.label`)}
        meta={<ReadingMeta document={document} paper={paperColors} />}
        topics={
          <>
            {!exercisesPlaced(parts, document.exercises) && (
              <PracticeBlock exerciseId={null} />
            )}
            <ReadingTopics document={document} paper={paperColors} />
          </>
        }
      >
        <div
          lang="pt-BR"
          className={cn("doc-prose", fontClass)}
          style={getPaperProseStyle(paperColors)}
        >
          <PollScope documentId={document.id} path={path}>
            <ClientDocumentParts parts={parts} />
          </PollScope>
        </div>
      </DocumentPaper>
    </WithExercises>
  );
}
