import type { JSONContent } from "@tiptap/core";
import { Node, type Schema } from "@tiptap/pm/model";

type Doc = Record<string, unknown> | null | undefined;

/** Compared as nodes, not JSON: the database reorders keys and the editor fills in default attributes. */
const blocks = (schema: Schema, doc: Doc): Node[] =>
  ((doc as JSONContent | null)?.content ?? []).map((json) =>
    Node.fromJSON(schema, json),
  );

/** Blocks of `doc` that `known` lacks; repeats count, so the same passage filed twice is kept twice. */
function added(doc: Node[], known: Node[]): Node[] {
  const rest = [...known];
  return doc.filter((block) => {
    const at = rest.findIndex((other) => other.eq(block));
    if (at < 0) return true;
    rest.splice(at, 1);
    return false;
  });
}

/**
 * What another tab (or the reader) put on the saved page since `base`. `sent` is our own last attempt: when its
 * answer got lost the server already has it, and those blocks must not come back as someone else's.
 */
export function blocksAddedElsewhere(
  schema: Schema,
  server: Doc,
  base: Doc,
  sent?: Doc,
): Node[] {
  const saved = blocks(schema, server);
  const sinceBase = added(saved, blocks(schema, base));
  if (!sent) return sinceBase;
  const sinceSent = added(saved, blocks(schema, sent));
  return sinceSent.length < sinceBase.length ? sinceSent : sinceBase;
}
