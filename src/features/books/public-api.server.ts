import { cacheLife, cacheTag } from "next/cache";
import type { ApiResponse } from "@/types/api.types";
import type { BookFull } from "./api";

/**
 * Server-side read of a published book, for its metadata and link preview.
 * Native `fetch` without a session, as in `features/documents/public-api.server.ts`:
 * `apiClient` touches localStorage. A private author's or unpublished book is a 404 (null).
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getPublicBook(
  username: string,
  slug: string,
): Promise<BookFull | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`book:${username}/${slug}`);

  const response = await fetch(
    `${API_BASE_URL}/api/v1/books/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      `Failed to load book "${username}/${slug}": ${response.status} ${response.statusText}`,
    );
  }
  return ((await response.json()) as ApiResponse<BookFull>).data;
}
