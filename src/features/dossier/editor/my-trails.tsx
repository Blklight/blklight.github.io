"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { FolderOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SectionTitle } from "@/components/section-title";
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

/** /write: start a trail, or reopen one. A new trail asks for its title first, so giving up leaves no draft behind. */
export function MyTrails() {
  const t = useTranslations("trailDesk");
  const tw = useTranslations("write");
  const router = useRouter();
  const trails = useQuery({ queryKey: ["my-trails"], queryFn: listMyTrails });
  const [naming, setNaming] = useState(false);
  const [title, setTitle] = useState("");
  const create = useMutation({
    mutationFn: () => createTrail({ title: title.trim() }),
    onSuccess: (trail) => {
      // The page is kept while away: an open dialog would still be there on the way back.
      setNaming(false);
      router.push(`/edit/trail/${trail.id}`);
    },
  });

  return (
    <section aria-labelledby="my-trails" className="min-w-0">
      <SectionTitle
        id="my-trails"
        action={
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
        }
      >
        {tw("trails")}
      </SectionTitle>
      <p className="mb-4 max-w-xl text-sm text-muted-foreground">{t("lead")}</p>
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
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {trails.data.map((trail) => (
            <li key={trail.id} className="group">
              {/* A folder: the code on its tab, the title on the board. */}
              <Link
                href={`/edit/trail/${trail.id}`}
                className="flex h-full flex-col outline-none transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <span className="flex h-8 w-1/2 items-center gap-2 rounded-tl-xs bg-foreground pl-4 font-mono text-xs uppercase tracking-wider text-background background-texture [clip-path:polygon(0_0,calc(100%-1.5rem)_0,100%_100%,0_100%)]">
                  <FolderOpen aria-hidden className="size-4 shrink-0" />
                  {trail.code}
                </span>
                <span className="flex min-h-28 flex-1 flex-col justify-between gap-3 rounded-tr-xs rounded-b-xs bg-foreground px-4 pt-2 pb-4 text-background background-texture">
                  <span className="line-clamp-2 font-sans text-xl font-bold leading-tight tracking-tight underline-offset-4 wrap-anywhere group-hover:underline">
                    {trail.title}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider opacity-70">
                    {t(trail.status === "published" ? "published" : "draft")} ·{" "}
                    {t("documentCount", { count: trail.itemCount })}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
