import type { TreeNode } from "./tree-model";

/** A page in the notebook tree (blklight-api `features/notebook`). Order is the array order. */
export interface NotebookPage extends TreeNode {
  position: number;
  updatedAt: string;
}
