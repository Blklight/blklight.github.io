import type { JSONContent } from "@tiptap/core";
import type { SourceAttrs } from "./source-node";

export interface CitedDocument {
  documentId: string;
  /** Each filed passage and the page block it is in. */
  passages: { index: number; source: SourceAttrs }[];
}

/** The documents a page's source blocks come from, in the order they first show up. */
export function citedDocuments(content: unknown): CitedDocument[] {
  const found = new Map<string, CitedDocument>();
  ((content as JSONContent | null)?.content ?? []).forEach((block, index) => {
    const visit = (node: JSONContent) => {
      if (node.type === "source") {
        const source = node.attrs as SourceAttrs;
        const entry = found.get(source.documentId) ?? {
          documentId: source.documentId,
          passages: [],
        };
        entry.passages.push({ index, source });
        found.set(source.documentId, entry);
      }
      node.content?.forEach(visit);
    };
    visit(block);
  });
  return [...found.values()];
}
