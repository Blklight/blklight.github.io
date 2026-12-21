"use server";

import { updateTag } from "next/cache";

/**
 * Drops the cached public read of a document, so its author lands on the published page, not on a stale copy or on
 * the "not found" kept from a visit before it was published. It only expires a cache entry: nothing is read or sent.
 */
export async function refreshPublicDocument(username: string, slug: string) {
  const tag = `doc:${username}/${slug}`;
  if (
    typeof username !== "string" ||
    typeof slug !== "string" ||
    tag.length > 256
  )
    return;
  updateTag(tag);
}
