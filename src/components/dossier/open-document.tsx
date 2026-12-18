"use client";

import { useTranslations } from "next-intl";
import { DocumentPaper } from "@/components/document/document-paper";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { typeKey } from "@/components/feed/cards/card-theme";
import { ClientDocumentParts } from "@/components/reader/client-code";
import {
  ReadingMeta,
  ReadingTopics,
} from "@/components/reader/reading-context";
import {
  deriveReadDesign,
  documentParts,
} from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

/** A trail's document, open: the same paper, design and text as its public page. */
export function OpenDocument({ document }: { document: DocumentFull }) {
  const tk = useTranslations("kinds");
  const design = deriveReadDesign(document);
  const { paperColors, fontClass } = design;
  return (
    <DocumentPaper
      document={document}
      design={design}
      typeLabel={tk(`${typeKey(document.typeName)}.label`)}
      meta={<ReadingMeta document={document} paper={paperColors} />}
      topics={<ReadingTopics document={document} paper={paperColors} />}
    >
      <div
        lang="pt-BR"
        className={cn("doc-prose", fontClass)}
        style={getPaperProseStyle(paperColors)}
      >
        <ClientDocumentParts parts={documentParts(document.content)} />
      </div>
    </DocumentPaper>
  );
}
