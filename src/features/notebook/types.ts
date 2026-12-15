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
