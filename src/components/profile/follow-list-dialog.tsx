"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFollowList } from "@/features/profile/queries";

/** "N seguidores" / "N seguindo": opens the list in a dialog, fetched on open. */
export function FollowListDialog({
  username,
  kind,
  count,
}: {
  username: string;
  kind: "followers" | "following";
  count: number;
}) {
  const t = useTranslations("profile");
  const [open, setOpen] = useState(false);
  const list = useFollowList(username, kind, open);
  const people = (list.data?.items ?? []).flatMap((item) => {
    const person = item.follower ?? item.following;
    return person ? [person] : [];
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="group flex cursor-pointer flex-col text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground">
        <span className="font-sans text-3xl font-bold leading-none tabular-nums group-hover:underline underline-offset-4">
          {count}
        </span>{" "}
        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t(kind, { count })}
        </span>
      </DialogTrigger>
      <DialogContent className="rounded-xs">
        <DialogHeader>
          <DialogTitle>{t(`${kind}Title`, { username })}</DialogTitle>
        </DialogHeader>
        {list.isPending ? (
          <p className="text-sm text-muted-foreground">{t("loadingList")}</p>
        ) : list.data?.hidden ? (
          <p className="text-sm text-muted-foreground">{t("listHidden")}</p>
        ) : people.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("listEmpty")}</p>
        ) : (
          <ul className="-mx-1 max-h-[60vh] divide-y divide-border overflow-y-auto">
            {people.map((person) => (
              <li key={person.id}>
                <Link
                  href={`/${person.username}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-1 py-2.5 outline-none hover:bg-foreground/[0.04] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                >
                  <Avatar className="size-9 rounded-xs">
                    <AvatarImage
                      src={person.avatarUrl ?? undefined}
                      alt=""
                      className="rounded-xs"
                    />
                    <AvatarFallback className="rounded-xs">
                      {person.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-medium">
                      {person.displayName || person.username}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      @{person.username}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
