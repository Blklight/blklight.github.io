"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { useAppMeta } from "@/components/onboarding/app-meta";
import { AppTile } from "@/components/onboarding/app-tile";
import { RequireAuth } from "@/components/require-auth";
import { Button } from "@/components/ui/button";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  useAppCatalog,
  useMyApps,
  useToggleApp,
} from "@/features/apps/queries";
import type { PlatformApp } from "@/types/api.types";

export default function AppsPage() {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <Apps />
        </div>
      </section>
    </RequireAuth>
  );
}

/** Catalog of platform apps: activate or deactivate any time after onboarding. */
function Apps() {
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
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-12 animate-fade-in">
      <Link
        href="/account"
        className="font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline underline-offset-4"
      >
        {t("back")}
      </Link>
      <h1 className="mt-2 font-sans text-4xl font-bold tracking-tight">
        {t("title")}
      </h1>
      <p className="mt-2 mb-10 text-muted-foreground">{t("lead")}</p>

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
    </div>
  );
}
