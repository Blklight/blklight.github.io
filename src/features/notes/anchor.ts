import type { TextQuote } from "./types";

const CONTEXT = 32;

/**
 * On what is printed in the text without being the author's words (a tutorial's exercise blocks). It changes with the
 * reader and with where the document is read, so quotes skip it.
 */
export const NOT_QUOTED = { "data-not-quoted": "" };

function textNodes(root: Node): Text[] {
  const walker = root.ownerDocument?.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
  );
  const nodes: Text[] = [];
  while (walker?.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement?.closest("[data-not-quoted]")) nodes.push(node);
  }
  return nodes;
}

/** Quote of `range`, with some text around it to tell repeats apart. */
export function quoteFromRange(root: Node, range: Range): TextQuote | null {
  if (!root.contains(range.commonAncestorContainer)) return null;
  let before = "";
  let exact = "";
  let after = "";
  for (const node of textNodes(root)) {
    const { data } = node;
    if (!range.intersectsNode(node)) {
      if (exact) after += data;
      else before += data;
      continue;
    }
    const from = node === range.startContainer ? range.startOffset : 0;
    const to = node === range.endContainer ? range.endOffset : data.length;
    before += data.slice(0, from);
    exact += data.slice(from, to);
    after += data.slice(to);
  }
  if (!exact.trim()) return null;
  return {
    exact,
    prefix: before.slice(-CONTEXT),
    suffix: after.slice(0, CONTEXT),
  };
}

const sharedEnd = (a: string, b: string) => {
  let n = 0;
  while (
    n < a.length &&
    n < b.length &&
    a[a.length - 1 - n] === b[b.length - 1 - n]
  )
    n++;
  return n;
};
const sharedStart = (a: string, b: string) => {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
};

/** Finds the quote again in `root`; the occurrence whose context matches best wins. */
export function rangeFromQuote(root: Node, quote: TextQuote): Range | null {
  const nodes = textNodes(root);
  const text = nodes.map((n) => n.data).join("");
  let best = -1;
  let bestScore = -1;
  for (
    let at = text.indexOf(quote.exact);
    at !== -1;
    at = text.indexOf(quote.exact, at + 1)
  ) {
    const score =
      sharedEnd(
        text.slice(Math.max(0, at - quote.prefix.length), at),
        quote.prefix,
      ) + sharedStart(text.slice(at + quote.exact.length), quote.suffix);
    if (score > bestScore) {
      best = at;
      bestScore = score;
    }
  }
  if (best === -1) return null;

  const locate = (offset: number, isEnd: boolean) => {
    let seen = 0;
    for (const node of nodes) {
      const next = seen + node.data.length;
      if (offset < next || (isEnd && offset === next))
        return { node, offset: offset - seen };
      seen = next;
    }
    return null;
  };
  const start = locate(best, false);
  const end = locate(best + quote.exact.length, true);
  const range = root.ownerDocument?.createRange();
  if (!start || !end || !range) return null;
  range.setStart(start.node, start.offset);
  range.setEnd(end.node, end.offset);
  return range;
}
