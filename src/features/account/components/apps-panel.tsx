"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useAppMeta } from "@/components/onboarding/app-meta";
import { AppTile } from "@/components/onboarding/app-tile";
import { Button } from "@/components/ui/button";
import {
  useAppCatalog,
  useMyApps,
  useToggleApp,
} from "@/features/apps/queries";
import type { PlatformApp } from "@/types/api.types";
import { AccountHeading } from "./account-shell";

/** Catalog of platform apps: activate or deactivate any time after onboarding. */
export function AppsPanel() {
  const t = useTranslations("appsPage");
  const appMeta = useAppMeta();
  const catalog = useAppCatalog();
  const mine = useMyApps();
  const toggle = useToggleApp();
  const activeIds = new Set((mine.data ?? []).map((a) => a.appId));

  // DELETE /platform-apps/me/:id takes the activation row id, not the catalog id.
  const onToggle = (app: PlatformApp, active: boolean) =>
    toggle.mutate(
      {
        slug: app.slug,
        appId: mine.data?.find((a) => a.appId === app.id)?.id ?? app.id,
        active,
      },
      {
        onSuccess: () =>
          toast.success(
            t(active ? "deactivated" : "activated", {
              name: appMeta(app).name,
            }),
          ),
        onError: () =>
          toast.error(
            app.accessMode === "beta" ? t("needsInvite") : t("error"),
          ),
      },
    );

  return (
    <>
      <AccountHeading title={t("title")} lead={t("lead")} />
      {(catalog.isPending || mine.isPending) && (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      )}
      <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {catalog.data
          ?.filter((app) => appMeta(app).available)
          .map((app) => {
            const meta = appMeta(app);
            const active = activeIds.has(app.id);
            // Beta without an invite: say so instead of offering a button that fails.
            const locked = !active && app.canActivate === false;
            return (
              <li key={app.id} className="flex flex-col gap-2">
                <AppTile
                  app={app}
                  selected={active}
                  href={active ? meta.href : undefined}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    {active
                      ? t("active")
                      : app.accessMode === "beta"
                        ? t("beta")
                        : ""}
                  </span>
                  {locked && (
                    <span className="text-right font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      {t("inviteOnly")}
                    </span>
                  )}
                  {!locked && (
                    <Button
                      size="sm"
                      variant={active ? "outline" : "default"}
                      className="rounded-xs font-mono text-xs uppercase tracking-wider"
                      disabled={toggle.isPending}
                      onClick={() => onToggle(app, active)}
                    >
                      {t(active ? "deactivate" : "activate")}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
      </ul>
    </>
  );
}
