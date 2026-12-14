import { Node } from "@tiptap/core";

/** A passage filed from a published document; the document's title, type and author are copied at filing time. */
export interface SourceAttrs {
  documentId: string;
  username: string;
  slug: string;
  title: string;
  typeName: string;
  author: string;
  quote: string;
  prefix: string;
  suffix: string;
}

export interface SourceStorage {
  /** Opens the document beside the page at the passage; set by the notebook. */
  open: ((source: SourceAttrs) => void) | null;
}

declare module "@tiptap/core" {
  interface Storage {
    source: SourceStorage;
  }
}

const KEYS = [
  "documentId",
  "username",
  "slug",
  "title",
  "typeName",
  "author",
  "quote",
  "prefix",
  "suffix",
] as const;

/** Sources come from the reader's "Enviar ao caderno" (the API appends them); here they are read, moved or removed. */
export const SourceNode = Node.create<Record<string, never>, SourceStorage>({
  name: "source",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addStorage() {
    return { open: null };
  },
  addAttributes() {
    return Object.fromEntries(
      KEYS.map((key) => [
        key,
        {
          default: "",
          parseHTML: (el: HTMLElement) => el.getAttribute(`data-${key}`) ?? "",
          renderHTML: (attrs: Record<string, string>) => ({
            [`data-${key}`]: attrs[key],
          }),
        },
      ]),
    );
  },
  parseHTML() {
    return [{ tag: "figure[data-source]" }];
  },
  renderHTML({ node }) {
    return [
      "figure",
      { "data-source": "", "data-title": node.attrs.title },
      ["blockquote", {}, node.attrs.quote],
    ];
  },
});
