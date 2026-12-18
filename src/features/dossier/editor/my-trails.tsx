"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { FolderOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { createTrail, listMyTrails } from "../api";
import { nextTrailCode } from "../trail-code";

/** /write: start a trail, or reopen one. A new trail asks for its title first, so giving up leaves no draft behind. */
export function MyTrails() {
  const t = useTranslations("trailDesk");
  const router = useRouter();
  const trails = useQuery({ queryKey: ["my-trails"], queryFn: listMyTrails });
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState("");
  const create = useMutation({
    mutationFn: async () => {
      // Asked again: the list on screen may miss a trail just created.
      const mine = await listMyTrails();
      return createTrail({
        title: title.trim(),
        code: nextTrailCode(mine.map((trail) => trail.code)),
      });
    },
    onSuccess: (trail) => {
      // The page is kept while away: an open dialog would still be there on the way back.
      setNaming(false);
      router.push(`/edit/trail/${trail.id}`);
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">{t("lead")}</p>
        <Button
          type="button"
          variant="outline"
          disabled={trails.isPending}
          onClick={() => {
            create.reset();
            setTitle("");
            setNaming(true);
          }}
        >
          <Plus />
          {t("new")}
        </Button>
      </div>
      <Dialog open={naming} onOpenChange={setNaming}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("newTitle")}</DialogTitle>
            <DialogDescription>{t("newHint")}</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim() && !create.isPending) create.mutate();
            }}
          >
            <Input
              aria-label={t("title")}
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10"
            />
            {create.isError && (
              <p role="alert" className="text-sm text-destructive">
                {t("createError")}
              </p>
            )}
            <Button
              type="submit"
              className="self-end"
              disabled={!title.trim() || create.isPending}
            >
              {t("create")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      {trails.data && trails.data.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {trails.data.map((trail) => (
            <li key={trail.id}>
              <Link
                href={`/edit/trail/${trail.id}`}
                className="flex items-center gap-3 rounded-xs border border-border bg-card px-4 py-3 background-texture hover:border-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <FolderOpen aria-hidden className="size-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {trail.title}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {t(trail.status === "published" ? "published" : "draft")} ·{" "}
                    {t("documentCount", { count: trail.itemCount })}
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
