import type { ApiResponse } from "@/types/api.types";
import type { PublicContract, PublicSeal } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Server-side read of GET /api/v1/public/contracts/:token. Native fetch, not
 * apiClient (see features/documents/public-api.server.ts). Not cached: the
 * status changes when the client signs, and a revoked link must stop at once.
 * Null for a missing or revoked link.
 */
export async function getPublicContract(
  token: string,
): Promise<PublicContract | null> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/public/contracts/${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Failed to load contract: ${response.status}`);
  return ((await response.json()) as ApiResponse<PublicContract>).data;
}

/** GET /api/v1/public/seals/:code; null for an unknown code. */
export async function getSeal(code: string): Promise<PublicSeal | null> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/public/seals/${encodeURIComponent(code)}`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error(`Failed to verify seal: ${response.status}`);
  return ((await response.json()) as ApiResponse<PublicSeal>).data;
}
