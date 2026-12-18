"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { getOwnTrail } from "@/features/dossier/api";
import { ownTrailKey } from "@/features/dossier/desk/use-desk-actions";
import { TrailReader } from "@/features/dossier/trail-reader";

/** The author's draft or published trail, as readers see the folder (notes and progress off). */
export default function TrailPreviewPage() {
  return (
    <RequireAuth>
      <Navbar />
      <Suspense>
        <Preview />
      </Suspense>
    </RequireAuth>
  );
}

function Preview() {
  const t = useTranslations("trailDesk");
  const { id } = useParams<{ id: string }>();
  const trail = useQuery({
    queryKey: ownTrailKey(id),
    queryFn: () => getOwnTrail(id),
    retry: false,
    refetchOnMount: "always",
  });
  if (trail.isError)
    return <p className="px-4 py-10 md:px-8">{t("notFound")}</p>;
  if (!trail.data)
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("opening")}
      </output>
    );
  return (
    <>
      <Link
        href={`/edit/trail/${id}`}
        className="fixed right-20 bottom-4 z-60 border border-foreground bg-background px-3 py-1.5 font-mono text-xs uppercase tracking-widest shadow-md"
      >
        {t("backToEditor")}
      </Link>
      <TrailReader trail={trail.data} signedIn preview />
    </>
  );
}
