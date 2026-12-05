"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Shelf, type ShelfItem } from "@/components/binding/shelf";
import { spineWidth } from "@/components/binding/spine";
import { Navbar } from "@/components/navbar";
import { getShelf } from "@/features/dossier/api";

/** An author's trails as a shelf of spines. */
export default function ShelfRoute() {
  return (
    <Suspense>
      <Navbar />
      <ShelfPage />
    </Suspense>
  );
}

function ShelfPage() {
  const t = useTranslations("shelf");
  const tt = useTranslations("trail");
  const router = useRouter();
  const { username } = useParams<{ username: string }>();
  const shelf = useQuery({
    queryKey: ["shelf", username],
    queryFn: () => getShelf(username),
    retry: false,
  });

  if (shelf.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/feed" className="underline underline-offset-4">
          {tt("back")}
        </Link>
      </div>
    );
  }
  if (!shelf.data) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }

  const { author, trails } = shelf.data;
  const name = author.displayName || author.username;
  const items: ShelfItem[] = trails.map((trail) => ({
    id: trail.slug,
    spineWidth: spineWidth("trail", trail.itemCount),
    spine: {
      kind: "trail",
      label: t("spineLabel"),
      title: trail.title,
      meta: [name, trail.code].filter(Boolean).join(" · "),
      colors: trail.colors,
    },
    cover: {
      code: trail.code ?? "",
      title: trail.title,
      statusLabel: tt("status"),
      subtitle: tt("subtitle", { count: trail.itemCount }),
    },
    count: trail.itemCount,
    label: t("spine", {
      code: trail.code ?? "",
      title: trail.title,
      count: trail.itemCount,
    }),
  }));

  return (
    <main className="px-4 py-10 md:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <Link href={`/${author.username}`} className="hover:underline">
          @{author.username}
        </Link>
      </p>
      <h1 className="mt-2 font-mono text-4xl font-bold uppercase tracking-tight md:text-5xl">
        {t("title", { name })}
      </h1>
      <p className="mt-2 mb-10 max-w-xl text-muted-foreground">
        {items.length ? t("lead") : t("empty")}
      </p>
      {items.length > 0 && (
        <Shelf
          items={items}
          openLabel={t("open")}
          closeLabel={t("close")}
          onOpen={(slug) => router.push(`/${author.username}/trilhas/${slug}`)}
        />
      )}
    </main>
  );
}
