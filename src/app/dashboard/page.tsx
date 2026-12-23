"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileText, PenLine } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { AppFooter } from "@/components/app-footer";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { useAppMeta } from "@/components/onboarding/app-meta";
import { AppTile } from "@/components/onboarding/app-tile";
import { CornerBrackets } from "@/components/onboarding/corner-brackets";
import { RequireAuth } from "@/components/require-auth";
import { SectionTitle } from "@/components/section-title";
import { buttonVariants } from "@/components/ui/button";
import { FilletCard } from "@/components/ui/fillet-card";
import { useMyApps } from "@/features/apps/queries";
import { useContractsToSign } from "@/features/contracts/queries";
import { getPublicFeed } from "@/features/documents/api";
import { useMyDocuments } from "@/features/documents/queries";
import { useCurrentProfile } from "@/features/profile/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentSummary } from "@/types/api.types";

const SHORT_DATE = { day: "2-digit", month: "short" } as const;
const TODAY = { weekday: "long", day: "numeric", month: "long" } as const;

const CTA = "group font-mono text-xs uppercase tracking-wider rounded-xs";

const HEADING_LINK =
  "inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider hover:underline underline-offset-4";

/** Opaque sheet for the lists, so their lines don't fight the ground's grid. */
const SHEET = "divide-y divide-border border border-foreground bg-background";

/** One document on a sheet: the type's icon on its color, the title, and what matters about it on the right. */
function DocRow({
  href,
  typeName,
  title,
  detail,
  aside,
}: {
  href: string;
  typeName: string;
  title: string;
  detail: string;
  aside?: ReactNode;
}) {
  const { icon: Icon, solid } = typeTheme(typeName);
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center gap-3 p-3 outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        <span
          aria-hidden
          className={cn("grid size-9 shrink-0 place-items-center", solid)}
        >
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-sans font-semibold tracking-tight">
            {title}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {detail}
          </span>
        </span>
        {aside}
      </Link>
    </li>
  );
}

/** The newest draft, big, so the next session starts where the last one ended. Same stock as the app tiles. */
function ContinueCard({ doc }: { doc: DocumentSummary }) {
  const t = useTranslations("dashboard");
  const tc = useTranslations("common");
  const tk = useTranslations("kinds");
  const format = useFormatter();
  const { icon: Icon, solid } = typeTheme(doc.typeName);
  return (
    <FilletCard
      corners={["br"]}
      size="lg"
      radius={6}
      rounded={20}
      bordered={false}
      className={cn("group/card relative background-texture", solid)}
    >
      <div className="flex min-h-64 flex-col p-5 md:p-6">
        <div className="flex items-start justify-between gap-4 font-mono text-xs uppercase">
          <span>
            {t("keepWriting")} · {tk(`${typeKey(doc.typeName)}.label`)}
          </span>
          <Icon aria-hidden className="size-6 shrink-0" strokeWidth={1.75} />
        </div>
        <div className="relative mt-5 px-4 py-4 md:px-5">
          <CornerBrackets size="size-3" className="opacity-80" />
          <h2 className="font-sans text-2xl font-bold leading-tight tracking-tight text-balance wrap-anywhere md:text-4xl">
            <Link
              href={`/edit/${doc.id}`}
              className="outline-none after:absolute after:-inset-x-6 after:-inset-y-24 decoration-2 underline-offset-4 group-hover/card:underline focus-visible:underline"
            >
              {doc.title || tc("untitled")}
            </Link>
          </h2>
          {doc.abstract && (
            <p className="mt-2 line-clamp-2 max-w-2xl text-sm">
              {doc.abstract}
            </p>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between gap-4 pt-5 pr-4 font-mono text-xs uppercase">
          <span>
            {t("editedOn", {
              date: format.dateTime(new Date(doc.updatedAt), SHORT_DATE),
            })}
          </span>
          <span className="inline-flex items-center gap-2 bg-dark px-3 py-2 tracking-wider text-light">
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
      corners={["br"]}
      size="lg"
      radius={6}
      rounded={20}
      bordered={false}
      className="bg-dark text-light"
    >
      <div className="flex min-h-64 flex-col p-6 md:p-8">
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
  const ts = useTranslations("documentStatus");
  const format = useFormatter();
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(true);
  const docs = useMyDocuments({ limit: 8, excludeType: "contract" });
  const apps = useMyApps();
  const usable = (apps.data ?? []).filter((app) => appMeta(app).available);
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
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {format.dateTime(new Date(), TODAY)}
          </p>
          <h1 className="mt-1 font-sans text-4xl font-bold leading-none tracking-tighter wrap-anywhere md:text-5xl">
            {t("hello")} {name}.
          </h1>
        </div>
        <Link
          href="/write"
          className={cn(buttonVariants({ size: "lg" }), CTA, "h-10")}
        >
          <PenLine className="size-4" />
          {t("newText")}
        </Link>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_28rem] 2xl:grid-cols-[minmax(0,1fr)_32rem] gap-10">
        <div className="flex flex-col gap-10 min-w-0">
          {docs.isPending ? (
            <div className="min-h-64 rounded-[1.25rem] bg-muted animate-pulse" />
          ) : draft ? (
            <ContinueCard doc={draft} />
          ) : (
            <StartCard />
          )}

          <section aria-labelledby="textos">
            <SectionTitle
              id="textos"
              action={
                user?.username && (
                  <Link href={`/${user.username}`} className={HEADING_LINK}>
                    {t("viewProfile")}
                    <ArrowRight className="size-3.5" />
                  </Link>
                )
              }
            >
              {t("yourTexts")}
            </SectionTitle>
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
              <ul className={SHEET}>
                {rest.map((doc) => (
                  <DocRow
                    key={doc.id}
                    href={`/edit/${doc.id}`}
                    typeName={doc.typeName}
                    title={doc.title || tc("untitled")}
                    detail={`${tk(`${typeKey(doc.typeName)}.label`)} · ${t(
                      "editedOnLower",
                      {
                        date: format.dateTime(
                          new Date(doc.updatedAt),
                          SHORT_DATE,
                        ),
                      },
                    )}`}
                    aside={
                      // Published is the rule on this list; only the exception is marked.
                      doc.status !== "published" && (
                        <span className="shrink-0 border border-dashed border-foreground/50 px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-wider">
                          {ts(doc.status)}
                        </span>
                      )
                    }
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-10 min-w-0">
          <section aria-labelledby="apps">
            <SectionTitle id="apps">{t("yourApps")}</SectionTitle>
            {usable.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2">
                {usable.map((app) => (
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
            <SectionTitle
              id="do-feed"
              action={
                <Link href="/feed" className={HEADING_LINK}>
                  {t("openFeed")}
                  <ArrowRight className="size-3.5" />
                </Link>
              }
            >
              {t("fromFeed")}
            </SectionTitle>
            {feed.data && feed.data.items.length > 0 && (
              <ul className={SHEET}>
                {feed.data.items.map((doc) => (
                  <DocRow
                    key={doc.id}
                    href={`/${doc.author.username}/${doc.slug}`}
                    typeName={doc.typeName}
                    title={doc.title}
                    detail={doc.author.displayName || doc.author.username}
                  />
                ))}
              </ul>
            )}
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
      <Dashboard />
      <AppFooter />
    </RequireAuth>
  );
}
