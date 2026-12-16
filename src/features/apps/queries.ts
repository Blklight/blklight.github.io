import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse, PlatformApp } from "@/types/api.types";

/** Same keys the onboarding and the dashboard already use, so one invalidation refreshes all. */
export const appKeys = {
  catalog: ["platform-apps"] as const,
  mine: ["platform-apps", "me"] as const,
};

export type MyApp = Pick<PlatformApp, "slug" | "name" | "description"> & {
  id: string;
  appId: string;
  activatedAt: string;
};

export const useAppCatalog = () =>
  useQuery({
    queryKey: appKeys.catalog,
    queryFn: () =>
      apiClient
        .get<ApiResponse<PlatformApp[]>>("/api/v1/platform-apps")
        .then(unwrap),
  });

export const useMyApps = (enabled = true) =>
  useQuery({
    queryKey: appKeys.mine,
    queryFn: () =>
      apiClient
        .get<ApiResponse<MyApp[]>>("/api/v1/platform-apps/me")
        .then(unwrap),
    enabled,
  });

/** Beta apps without an accepted invite answer 400 (the API lists them as invalid slugs). */
export function useToggleApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      slug,
      appId,
      active,
    }: {
      slug: string;
      /** When active: the activation row id (`MyApp.id`). */
      appId: string;
      active: boolean;
    }) =>
      active
        ? apiClient.delete(
            `/api/v1/platform-apps/me/${encodeURIComponent(appId)}`,
          )
        : apiClient.post("/api/v1/platform-apps/me", { apps: [slug] }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: appKeys.catalog }),
  });
}

/** null while loading; the API is the real gate (403 APP_NOT_ACTIVE). */
export function useHasApp(slug: string, enabled = true): boolean | null {
  const mine = useMyApps(enabled);
  return mine.data ? mine.data.some((a) => a.slug === slug) : null;
}
