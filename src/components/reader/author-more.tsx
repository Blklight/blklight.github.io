"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, UserCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { Badge } from "@/components/badge";
import { followProfile, unfollowProfile } from "@/features/profile/api";
import { profileKeys, useProfile } from "@/features/profile/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentAuthor } from "@/types/api.types";

const button =
  "inline-flex h-9 items-center gap-2 border border-foreground px-3 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground cursor-pointer disabled:cursor-default disabled:opacity-60";

function FollowButton({ username }: { username: string }) {
  const t = useTranslations("reader");
  const tp = useTranslations("profile");
  const router = useRouter();
  const signedIn = useSignedIn();
  const me = useAuthStore((s) => s.user?.username);
  const queryClient = useQueryClient();
  const { data: profile } = useProfile(username);
  const status = profile?.followStatus;
  const active = status === "accepted" || status === "pending";
  const follow = useMutation({
    mutationFn: () =>
      active ? unfollowProfile(username) : followProfile(username),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: profileKeys.public(username) }),
  });

  if (me === username) return null;

  return (
    <button
      type="button"
      disabled={follow.isPending}
      onClick={() => (signedIn ? follow.mutate() : router.push("/auth"))}
      className={cn(
        button,
        active ? "bg-background" : "bg-foreground text-background",
      )}
    >
      {active ? (
        <UserCheck aria-hidden className="size-4" />
      ) : (
        <UserPlus aria-hidden className="size-4" />
      )}
      {status === "accepted"
        ? tp("following")
        : status === "pending"
          ? tp("requestPending")
          : t("follow")}
    </button>
  );
}

function AuthorCard({ author }: { author: DocumentAuthor }) {
  const t = useTranslations("reader");
  const tp = useTranslations("profile");
  const format = useFormatter();
  const { data: profile } = useProfile(author.username);
  const name = author.displayName || author.username;
  const memberSince = profile?.createdAt;

  return (
    <div className="mt-3 grid gap-6 border border-border bg-card p-6 md:grid-cols-[auto_1fr] md:items-start">
      <div className="mx-auto w-64 max-w-full md:mx-0">
        {memberSince && (
          <Badge
            data={{
              name,
              handle: author.username,
              avatarUrl: author.avatarUrl,
              memberSince,
              // shortcut: the public profile has no member number yet; show it once the API returns one.
              memberId: "—",
            }}
          />
        )}
      </div>
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-2xl font-medium tracking-tight">{name}</p>
          <p className="font-mono text-sm text-muted-foreground">
            @{author.username}
          </p>
        </div>
        {profile?.bio && (
          <p className="max-w-prose text-sm text-foreground/90">
            {profile.bio}
          </p>
        )}
        {memberSince && (
          <p className="text-xs text-muted-foreground">
            {tp("memberSince", {
              date: format.dateTime(new Date(memberSince), {
                dateStyle: "medium",
                timeZone: "UTC",
              }),
            })}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <FollowButton username={author.username} />
          <Link
            href={`/${author.username}`}
            className={cn(button, "border-border hover:border-foreground")}
          >
            {t("viewProfile")}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** "Ver mais sobre [autor]" after the text: opens the author's badge and details. */
export function AuthorMore({ author }: { author: DocumentAuthor }) {
  const t = useTranslations("reader");
  const [open, setOpen] = useState(false);
  const name = author.displayName || author.username;

  return (
    <section className="mt-6">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="author-more"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between border-y-2 border-foreground py-3 text-left font-mono text-xs uppercase tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        {t("moreAbout", { name })}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      <div id="author-more" hidden={!open}>
        {open && <AuthorCard author={author} />}
      </div>
    </section>
  );
}
