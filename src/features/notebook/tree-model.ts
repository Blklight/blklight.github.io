export type TreeNode = { id: string; title: string; parentId: string | null };
export type Drop = "before" | "after" | "inside";

export const childrenOf = <T extends TreeNode>(
  nodes: T[],
  parentId: string | null,
) => nodes.filter((n) => n.parentId === parentId);

export function isDescendant(
  nodes: TreeNode[],
  id: string,
  ancestorId: string,
): boolean {
  const seen = new Set<string>();
  let cur = nodes.find((n) => n.id === id)?.parentId ?? null;
  while (cur && !seen.has(cur)) {
    if (cur === ancestorId) return true;
    seen.add(cur);
    cur = nodes.find((n) => n.id === cur)?.parentId ?? null;
  }
  return false;
}

/** Sibling order is the order in the array. Returns the same array when the move is not allowed. */
export function moveNode<T extends TreeNode>(
  nodes: T[],
  id: string,
  targetId: string,
  drop: Drop,
): T[] {
  if (id === targetId || isDescendant(nodes, targetId, id)) return nodes;
  const node = nodes.find((n) => n.id === id);
  const target = nodes.find((n) => n.id === targetId);
  if (!node || !target) return nodes;
  const rest = nodes.filter((n) => n.id !== id);
  const moved = {
    ...node,
    parentId: drop === "inside" ? target.id : target.parentId,
  };
  if (drop === "inside") return [...rest, moved];
  const at = rest.indexOf(target) + (drop === "after" ? 1 : 0);
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

export const removeBranch = <T extends TreeNode>(nodes: T[], id: string) =>
  nodes.filter((n) => n.id !== id && !isDescendant(nodes, n.id, id));
