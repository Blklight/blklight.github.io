"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Shelf, type ShelfItem } from "@/components/binding/shelf";
import { spineWidth } from "@/components/binding/spine";
import { getShelf } from "@/features/dossier/api";

/** An author's trails as a shelf of spines. */
export function TrailShelfView({
  username,
  embedded = false,
}: {
  username: string;
  /** Inside the profile tabs: no handle line and no page title. */
  embedded?: boolean;
}) {
  const t = useTranslations("shelf");
  const tt = useTranslations("trail");
  const router = useRouter();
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
      author: name,
    },
    count: trail.itemCount,
    label: t("spine", {
      code: trail.code ?? "",
      title: trail.title,
      count: trail.itemCount,
    }),
    details: (
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {trail.code} ·{" "}
          {t("counts", {
            docs: trail.itemCount,
            tabs: trail.sections.length,
          })}
        </p>
        <p className="text-xl font-semibold tracking-tight">{trail.title}</p>
        {trail.description && (
          <p className="text-sm text-muted-foreground">{trail.description}</p>
        )}
        {trail.sections.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label={t("tabs")}>
            {trail.sections.map((section) => (
              <li
                key={section.title}
                className="px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[oklch(0.18_0_0)]"
                style={{ background: section.color ?? "var(--muted)" }}
              >
                {section.title}
              </li>
            ))}
          </ul>
        )}
        {trail.progress && (
          <div className="flex flex-col gap-2 border-t border-foreground/20 pt-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em]">
              {t("read", { read: trail.progress.read, total: trail.itemCount })}
            </p>
            {trail.progress.lastSlug && (
              <Link
                href={`/${author.username}/trails/${trail.slug}?doc=${trail.progress.lastSlug}`}
                className="self-start font-mono text-xs uppercase tracking-widest underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                {t("continue")}
              </Link>
            )}
          </div>
        )}
      </div>
    ),
  }));

  return (
    // pb-40: room under the shelf for a pulled volume, so opening one never grows the page.
    <div className={embedded ? "pb-40" : "px-4 pt-10 pb-40 md:px-8"}>
      {!embedded && (
        <>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Link href={`/${author.username}`} className="hover:underline">
              @{author.username}
            </Link>
          </p>
          <h1 className="mt-2 font-mono text-4xl font-bold uppercase tracking-tight md:text-5xl">
            {t("title", { name })}
          </h1>
        </>
      )}
      <p
        className={
          embedded
            ? "mb-6 max-w-xl text-muted-foreground"
            : "mt-2 mb-10 max-w-xl text-muted-foreground"
        }
      >
        {items.length ? t("lead") : t("empty")}
      </p>
      {items.length > 0 && (
        <Shelf
          items={items}
          openLabel={t("open")}
          closeLabel={t("close")}
          label={t("title", { name })}
          onOpen={(slug) => router.push(`/${author.username}/trails/${slug}`)}
        />
      )}
    </div>
  );
}
