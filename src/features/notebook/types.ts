import type { TextQuote } from "@/features/notes/types";
import type { TreeNode } from "./tree-model";

/** A page in the notebook tree (blklight-api `features/notebook`). Order is the array order. */
export interface NotebookPage extends TreeNode {
  position: number;
  updatedAt: string;
}

/** A page that links to the open one, with each paragraph that does: text and linked pages in order. */
export interface Backlink {
  id: string;
  excerpts: ({ text: string } | { pageId: string })[][];
}

export interface PageEdge {
  from: string;
  to: string;
}

/** A published document as it is now (its source blocks keep the title and address of when they were filed). */
export interface DocumentRef {
  id: string;
  username: string;
  slug: string;
  title: string;
  typeName: string;
  author: string;
}

export interface ReadingNote {
  id: string;
  anchor: TextQuote | null;
  text: string;
  color: string | null;
  createdAt: string;
}

export interface ReadingGroup {
  documentId: string;
  /** Null when the document can no longer be opened. */
  document: DocumentRef | null;
  notes: ReadingNote[];
}

/** One archiving: the page and how many left with it. */
export interface ArchivedPage {
  id: string;
  title: string;
  archivedAt: string;
  inside: number;
  /** Where it goes back to; null for the top of the notebook. */
  parent: { id: string; title: string } | null;
}

export interface SearchHit {
  id: string;
  title: string;
  /** Text around the match; null when only the title has it. */
  excerpt: string | null;
}
