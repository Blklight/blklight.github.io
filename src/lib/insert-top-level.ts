import type { Node as PMNode } from "@tiptap/pm/model";
import type { Transaction } from "@tiptap/pm/state";

/**
 * Puts a block straight under the document, after the paragraph the author is in, or in its place while empty. The
 * reader only shows such blocks there, not inside a list or a quote.
 */
export function insertTopLevel(tr: Transaction, block: PMNode) {
  const { $to, to } = tr.selection;
  if ($to.depth === 1 && $to.parent.content.size === 0)
    tr.replaceWith($to.before(1), $to.after(1), block);
  else tr.insert($to.depth ? $to.after(1) : to, block);
}
