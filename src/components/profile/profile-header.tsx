"use client";

import { Lock, Pencil } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/badge";
import { FollowButton } from "@/components/reader/author-more";
import type { ProfilePublic } from "@/types/api.types";
import { FollowListDialog } from "./follow-list-dialog";
import { ProfileBanner } from "./profile-banner";

const CHIP =
  "inline-flex h-9 items-center gap-2 border px-3 font-mono text-xs uppercase tracking-wider outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

/** Cover band on top; badge overlapping it, name and counts beside it, actions on the far right. */
export function ProfileHeader({
  profile,
  joined,
  showWork,
}: {
  profile: ProfilePublic;
  /** Null when the copy is redacted (private profile the viewer may not see). */
  joined: Date | null;
  showWork: boolean;
}) {
  const t = useTranslations("profile");
  const name = profile.displayName || profile.username;

  return (
    <header className="flex flex-col border-b border-foreground pb-8">
      <ProfileBanner
        username={profile.username}
        coverUrl={profile.coverUrl}
        showWork={showWork}
      />
      <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:px-6 lg:gap-10">
        {joined && (
          // zoom (not scale) so the smaller badge also takes less room in the grid.
          <div className="relative z-10 mx-auto -mt-20 w-fit max-w-full [zoom:0.8] md:mx-0 md:-mt-44">
            <Badge
              data={{
                name,
                handle: profile.username,
                avatarUrl: profile.avatarUrl,
                memberSince: joined.toISOString(),
                // shortcut: the public profile has no member number yet; show it once the API returns one.
                memberId: "—",
              }}
            />
          </div>
        )}

        <div
          className={`flex min-w-0 flex-col gap-4 md:flex-row md:items-end md:justify-between ${joined ? "" : "pt-6"}`}
        >
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
              @{profile.username}
              {profile.isPrivate && (
                <Lock className="size-3.5" aria-label={t("private")} />
              )}
            </p>
            <h1 className="mt-1 font-sans text-4xl font-bold tracking-tight break-words md:text-6xl">
              {name}
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <FollowListDialog
                username={profile.username}
                kind="followers"
                count={profile.followersCount}
              />
              <FollowListDialog
                username={profile.username}
                kind="following"
                count={profile.followingCount}
              />
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {profile.isSelf ? (
              <Link
                href="/account"
                className={`${CHIP} border-foreground bg-foreground text-background`}
              >
                <Pencil className="size-4" aria-hidden />
                {t("editProfile")}
              </Link>
            ) : (
              <FollowButton username={profile.username} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
