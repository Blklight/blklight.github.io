import type { JSONContent } from "@tiptap/core";
import { foldText } from "@/lib/fold-text";
import type { TreeNode } from "./tree-model";

export const titleIn = (pages: TreeNode[] | undefined, id: unknown) =>
  pages?.find((p) => p.id === id)?.title ?? "";

/** The body with each `[[link]]` turned into the linked page's title, for whatever reads it as plain text. */
export function withLinkTitles(
  content: unknown,
  pages: TreeNode[] | undefined,
): JSONContent | null {
  const swap = (node: JSONContent): JSONContent => {
    if (node.type === "pageLink")
      return { type: "text", text: titleIn(pages, node.attrs?.pageId) };
    return node.content ? { ...node, content: node.content.map(swap) } : node;
  };
  return content ? swap(content as JSONContent) : null;
}

/** Text of a node: inline pieces together, blocks one per line. */
export function plainText(node: JSONContent | null): string {
  if (!node) return "";
  if (node.type === "hardBreak") return " ";
  if (node.text !== undefined) return node.text;
  const inline = node.content?.some((c) => c.type === "text");
  return (node.content ?? [])
    .map(plainText)
    .filter(Boolean)
    .join(inline ? "" : "\n");
}

const MAX_CHOICES = 8;

/** What `[[query` offers: pages whose title has the text (starting with it first), and the title to create when none is exactly it. */
export function linkChoices<T extends TreeNode>(
  pages: T[],
  query: string,
  currentId?: string,
): { pages: T[]; create: string | null } {
  const name = query.trim();
  const q = foldText(name);
  const found = pages.filter((p) => foldText(p.title).includes(q));
  const others = found.filter((p) => p.id !== currentId);
  const first = others.filter((p) => foldText(p.title).startsWith(q));
  return {
    pages: [...first, ...others.filter((p) => !first.includes(p))].slice(
      0,
      MAX_CHOICES,
    ),
    create: name && !found.some((p) => foldText(p.title) === q) ? name : null,
  };
}
