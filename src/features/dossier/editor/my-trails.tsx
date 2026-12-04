"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { FolderOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { createTrail, listMyTrails } from "../api";

/** /escrever: start a trail, or reopen one. A new trail is created as a draft on click. */
export function MyTrails() {
  const t = useTranslations("trailEditor");
  const router = useRouter();
  const trails = useQuery({ queryKey: ["my-trails"], queryFn: listMyTrails });
  const create = useMutation({
    mutationFn: () =>
      createTrail({
        title: t("untitled"),
        code: `TRL-${String((trails.data?.length ?? 0) + 1).padStart(3, "0")}`,
      }),
    onSuccess: (trail) => router.push(`/editar/trilha/${trail.id}`),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">{t("lead")}</p>
        <Button
          type="button"
          variant="outline"
          disabled={create.isPending || trails.isPending}
          onClick={() => create.mutate()}
        >
          <Plus />
          {t("new")}
        </Button>
      </div>
      {create.isError && (
        <p role="alert" className="text-sm text-destructive">
          {t("createError")}
        </p>
      )}
      {trails.data && trails.data.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {trails.data.map((trail) => (
            <li key={trail.id}>
              <Link
                href={`/editar/trilha/${trail.id}`}
                className="flex items-center gap-3 rounded-xs border border-border bg-card px-4 py-3 background-texture hover:border-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <FolderOpen aria-hidden className="size-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {trail.title}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {t(trail.status === "published" ? "published" : "draft")} ·{" "}
                    {t("documentCount", { count: trail.chapterCount })}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
