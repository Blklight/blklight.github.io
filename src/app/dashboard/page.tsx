"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileText, PenLine } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { useAppMeta } from "@/components/onboarding/app-meta";
import { AppTile } from "@/components/onboarding/app-tile";
import { DitherSpotlight } from "@/components/onboarding/dither-spotlight";
import { RequireAuth } from "@/components/require-auth";
import { buttonVariants } from "@/components/ui/button";
import { FilletCard } from "@/components/ui/fillet-card";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { useContractsToSign } from "@/features/contracts/queries";
import { getPublicFeed } from "@/features/documents/api";
import { useMyDocuments } from "@/features/documents/queries";
import { useCurrentProfile } from "@/features/profile/queries";
import { apiClient } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type {
  ApiResponse,
  DocumentStatus,
  DocumentSummary,
  PlatformApp,
} from "@/types/api.types";

type MyApp = Pick<PlatformApp, "slug" | "name" | "description"> & {
  id: string;
};

const SHORT_DATE = { day: "2-digit", month: "short" } as const;
const TODAY = { weekday: "long", day: "numeric", month: "long" } as const;

const CTA = "group font-mono text-xs uppercase tracking-wider rounded-xs";

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      className="font-sans text-xl font-bold tracking-tight pb-2 mb-4 border-b-2 border-foreground"
    >
      {children}
    </h2>
  );
}

function StatusChip({ status }: { status: DocumentStatus }) {
  const t = useTranslations("documentStatus");
  return (
    <span
      className={cn(
        "shrink-0 px-2 py-0.5 rounded-xs font-mono text-[0.7rem] uppercase tracking-wider border",
        status === "published"
          ? "bg-foreground text-background border-foreground"
          : "border-dashed border-foreground/50 text-muted-foreground",
      )}
    >
      {t(status)}
    </span>
  );
}

/** The newest draft, big, so the next session starts where the last one ended. */
function ContinueCard({ doc }: { doc: DocumentSummary }) {
  const t = useTranslations("dashboard");
  const tc = useTranslations("common");
  const tk = useTranslations("kinds");
  const format = useFormatter();
  const theme = typeTheme(doc.typeName);
  return (
    <FilletCard
      corners={["tr", "bl"]}
      size="lg"
      radius={6}
      rounded={2}
      className={cn("group/card relative overflow-hidden min-h-56", theme.wash)}
    >
      <DitherSpotlight radius={180} className={theme.text} />
      <div className="relative h-full min-h-[inherit] flex flex-col p-6 md:p-8 pointer-events-none">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t("keepWriting")} · {tk(`${typeKey(doc.typeName)}.label`)}
        </p>
        <h3 className="mt-3 font-sans text-3xl md:text-4xl font-bold tracking-tight leading-[1.05] text-balance">
          <Link
            href={`/edit/${doc.id}`}
            className="pointer-events-auto outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-current hover:underline underline-offset-4 decoration-2"
          >
            {doc.title || tc("untitled")}
          </Link>
        </h3>
        {doc.abstract && (
          <p className="mt-3 max-w-2xl text-muted-foreground line-clamp-2">
            {doc.abstract}
          </p>
        )}
        <div className="mt-auto pt-6 flex items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground">
            {t("editedOn", {
              date: format.dateTime(new Date(doc.updatedAt), SHORT_DATE),
            })}
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
            {t("continue")}
            <ArrowRight className="size-4 transition-transform group-hover/card:translate-x-1" />
          </span>
        </div>
      </div>
    </FilletCard>
  );
}

function StartCard() {
  const t = useTranslations("dashboard");
  return (
    <FilletCard
      corners={["tr", "bl"]}
      size="lg"
      radius={6}
      rounded={2}
      bordered={false}
      className="relative overflow-hidden min-h-56 bg-dark text-light"
    >
      <div className="h-full min-h-[inherit] flex flex-col p-6 md:p-8">
        <p className="font-mono text-xs uppercase tracking-wider text-light/60">
          {t("blankPage")}
        </p>
        <p className="mt-3 font-sans text-4xl md:text-5xl font-black uppercase tracking-tighter leading-[0.9] text-cyber-yellow-400">
          {t("firstTextTop")}
          <br />
          {t("firstTextBottom")}
        </p>
        <Link
          href="/write"
          className={cn(
            buttonVariants({ size: "lg" }),
            CTA,
            "mt-auto self-start bg-light text-dark hover:bg-light/90",
          )}
        >
          {t("openEditor")}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </FilletCard>
  );
}

function Dashboard() {
  const t = useTranslations("dashboard");
  const appMeta = useAppMeta();
  const tk = useTranslations("kinds");
  const tc = useTranslations("common");
  const format = useFormatter();
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(true);
  const docs = useMyDocuments({ limit: 8, excludeType: "contract" });
  const apps = useQuery({
    queryKey: ["platform-apps", "me"],
    queryFn: async () =>
      (await apiClient.get<ApiResponse<MyApp[]>>("/api/v1/platform-apps/me"))
        .data.data,
  });
  const toSign = useContractsToSign();
  const feed = useQuery({
    queryKey: ["dashboard", "feed"],
    queryFn: () => getPublicFeed({ limit: 4 }),
  });

  const name = profile?.displayName ?? user?.username ?? "";
  const draft = docs.data?.find((doc) => doc.status === "draft");
  const rest = (docs.data ?? []).filter((doc) => doc !== draft);

  return (
    <div className="px-4 md:px-8 py-10 animate-fade-in">
      <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end mb-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground first-letter:uppercase">
            {format.dateTime(new Date(), TODAY)}
          </p>
          <h1 className="mt-2 font-sans text-5xl md:text-7xl font-bold tracking-tighter leading-[0.95] wrap-anywhere">
            {t("hello")}{" "}
            <span className="text-blklight-500 dark:text-blklight-400">
              {name}
            </span>
            .
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/write"
            className={cn(buttonVariants({ size: "lg" }), CTA, "h-10")}
          >
            <PenLine className="size-4" />
            {t("newText")}
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_18rem] gap-10">
        <div className="flex flex-col gap-10 min-w-0">
          {docs.isPending ? (
            <div className="min-h-56 rounded-xs bg-muted animate-pulse" />
          ) : draft ? (
            <ContinueCard doc={draft} />
          ) : (
            <StartCard />
          )}

          <section aria-labelledby="textos">
            <div className="flex items-baseline justify-between gap-4">
              <SectionTitle id="textos">{t("yourTexts")}</SectionTitle>
            </div>
            {docs.isError ? (
              <div className="flex items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  {t("loadError")}
                </p>
                <button
                  type="button"
                  onClick={() => docs.refetch()}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "rounded-xs",
                  )}
                >
                  {tc("retry")}
                </button>
              </div>
            ) : rest.length === 0 && !docs.isPending ? (
              <p className="flex items-center gap-3 text-sm text-muted-foreground">
                <FileText className="size-4" />
                {draft ? t("noOtherTexts") : t("noTexts")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {rest.map((doc) => (
                  <li key={doc.id}>
                    <Link
                      href={`/edit/${doc.id}`}
                      className="group flex items-center gap-4 py-3.5 rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "h-9 w-1.5 shrink-0 rounded-[1px]",
                          typeTheme(doc.typeName).solid,
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium group-hover:underline underline-offset-4">
                          {doc.title || tc("untitled")}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {tk(`${typeKey(doc.typeName)}.label`)} ·{" "}
                          {t("editedOnLower", {
                            date: format.dateTime(
                              new Date(doc.updatedAt),
                              SHORT_DATE,
                            ),
                          })}
                        </span>
                      </span>
                      <StatusChip status={doc.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {user?.username && (
              <Link
                href={`/${user.username}`}
                className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
              >
                {t("viewProfile")}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-10 min-w-0">
          <section aria-labelledby="apps">
            <SectionTitle id="apps">{t("yourApps")}</SectionTitle>
            {apps.data && apps.data.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3">
                {apps.data.map((app) => (
                  <li key={app.id}>
                    <AppTile app={app} href={appMeta(app).href} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                {apps.isPending ? tc("loading") : t("noApps")}
              </p>
            )}
            <Link
              href="/account/apps"
              className="mt-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider hover:underline underline-offset-4"
            >
              {t("manageApps")}
              <ArrowRight className="size-3.5" />
            </Link>
            {toSign.data && toSign.data.length > 0 && (
              <Link
                href="/contracts"
                className="mt-2 flex w-fit items-center gap-2 font-mono text-xs uppercase tracking-wider hover:underline underline-offset-4"
              >
                {t("contractsToSign", { count: toSign.data.length })}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </section>

          <section aria-labelledby="do-feed">
            <SectionTitle id="do-feed">{t("fromFeed")}</SectionTitle>
            <ul className="flex flex-col gap-1">
              {feed.data?.items.map((doc) => (
                <li key={doc.id}>
                  <Link
                    href={`/${doc.author.username}/${doc.slug}`}
                    className="group flex items-center gap-3 py-2 rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-2.5 shrink-0 border border-dark/40",
                        typeTheme(doc.typeName).solid,
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm group-hover:underline underline-offset-4">
                      {doc.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {doc.author.displayName || doc.author.username}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/feed"
              className="mt-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider hover:underline underline-offset-4"
            >
              {t("openFeed")}
              <ArrowRight className="size-3.5" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <Dashboard />
        </div>
      </section>
    </RequireAuth>
  );
}
