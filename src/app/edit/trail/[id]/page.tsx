"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/navbar";
import { ActionStatus, useActionStatus } from "@/components/page-actions";
import { RequireAuth } from "@/components/require-auth";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { getMyDocuments } from "@/features/documents/api";
import { documentKeys, useCategories } from "@/features/documents/queries";
import { useCategoryName } from "@/features/documents/use-category-name";
import { getOwnTrail, type TrailFull } from "@/features/dossier/api";
import { TrailDesk } from "@/features/dossier/desk/trail-desk";
import {
  ownTrailKey,
  useDeskActions,
} from "@/features/dossier/desk/use-desk-actions";

export default function TrailDeskPage() {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <TrailLoader />
        </div>
      </section>
    </RequireAuth>
  );
}

function TrailLoader() {
  const t = useTranslations("trailDesk");
  const { id } = useParams<{ id: string }>();
  // A sheet may have been published since: ask again on every opening. The desk itself minds the window's focus.
  const trail = useQuery({
    queryKey: ownTrailKey(id),
    queryFn: () => getOwnTrail(id),
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  if (trail.data) return <Desk key={id} trail={trail.data} />;
  if (trail.isError)
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/write" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  return (
    <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
      {t("opening")}
    </output>
  );
}

function Desk({ trail }: { trail: TrailFull }) {
  const [status, announce] = useActionStatus();
  const { actions, saveState } = useDeskActions(trail.id, announce);
  const categories = useCategories();
  const categoryName = useCategoryName();
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQ(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const params = {
    limit: 50,
    excludeType: "contract",
    ...(q && { q }),
  };
  const documents = useQuery({
    queryKey: documentKeys.list(params),
    queryFn: () => getMyDocuments(params),
    placeholderData: keepPreviousData,
  });

  return (
    <TrailDesk
      trail={trail}
      actions={actions}
      categories={(categories.data ?? []).map((c) => ({
        id: c.id,
        name: categoryName(c),
      }))}
      documents={documents.data ?? []}
      documentsLoading={documents.isPending}
      query={query}
      onQuery={setQuery}
      saveState={saveState}
      status={<ActionStatus status={status} className="w-full" />}
    />
  );
}
