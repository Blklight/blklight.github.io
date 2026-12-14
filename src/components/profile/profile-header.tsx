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
    <header className="flex flex-col pb-4">
      <ProfileBanner
        username={profile.username}
        coverUrl={profile.coverUrl}
        coverSettings={profile.coverSettings}
        showWork={showWork}
        // Bleed through the page padding (main: px-4 py-4, md: px-10 py-6).
        className="-mx-4 -mt-4 w-auto border-x-0 border-t-0 md:-mx-10 md:-mt-6"
      />
      <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:px-6 lg:gap-10">
        {joined && (
          // zoom (not scale) so the smaller badge also takes less room in the grid.
          <div className="relative z-10 mx-auto -mt-28 w-fit max-w-full [zoom:0.8] md:mx-0 md:-mt-60">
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
            {/* The badge already carries the handle; without it (redacted copy), it goes here. */}
            {(!joined || profile.isPrivate) && (
              <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
                {!joined && `@${profile.username}`}
                {profile.isPrivate && (
                  <Lock className="size-3.5" aria-label={t("private")} />
                )}
              </p>
            )}
            <h1 className="mt-1 font-sans text-4xl font-bold tracking-tight break-words md:text-6xl">
              {name}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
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
                href="/profile/edit"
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
