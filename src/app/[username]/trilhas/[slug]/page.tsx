"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { getTrail } from "@/features/dossier/api";
import { TrailReader } from "@/features/dossier/trail-reader";
import { useRemoteNotes } from "@/features/dossier/use-remote-notes";
import { useSignedIn } from "@/hooks/use-signed-in";

export default function TrailRoute() {
  return (
    // Navbar and the trail read the URL: both stay inside Suspense (cacheComponents).
    <Suspense>
      <Navbar />
      <TrailLoader />
    </Suspense>
  );
}

function TrailLoader() {
  const t = useTranslations("trail");
  const ts = useTranslations("shelf");
  const { username, slug } = useParams<{ username: string; slug: string }>();
  const signedIn = useSignedIn();
  // Keyed by session: signing in refetches it with the reader's progress.
  const trail = useQuery({
    queryKey: ["trail", username, slug, signedIn],
    queryFn: () => getTrail(username, slug),
    enabled: signedIn !== null,
    retry: false,
  });
  const trailId = trail.data?.id;
  const notes = useRemoteNotes(trailId && signedIn ? { trailId } : null);

  if (trail.isError || notes.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/feed" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!trail.data || (signedIn && !notes.ready)) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  return (
    <>
      <Link
        href={`/${trail.data.author.username}/trilhas`}
        className="fixed bottom-4 left-4 z-40 border border-foreground bg-background px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest shadow-md hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        {ts("backToShelf")}
      </Link>
      <TrailReader trail={trail.data} signedIn={!!signedIn} />
    </>
  );
}
