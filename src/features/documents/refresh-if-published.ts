import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentWithStyle } from "@/types/api.types";
import { refreshPublicDocument } from "./refresh-public-document";

/**
 * After the author saves: a published document's public page shows the change on its next visit. Never fails the
 * save, which is already done: without it the cached page expires by itself in about a minute.
 */
export async function refreshIfPublished(
  doc: Pick<DocumentWithStyle, "status" | "slug"> | undefined,
) {
  const username = useAuthStore.getState().user?.username;
  if (doc?.status !== "published" || !username) return;
  await refreshPublicDocument(username, doc.slug).catch(() => {});
}
