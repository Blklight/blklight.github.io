"use client";

import { Lock, Pencil } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { Badge } from "@/components/badge";
import { FollowButton } from "@/components/reader/author-more";
import type { ProfilePublic } from "@/types/api.types";
import { FollowListDialog } from "./follow-list-dialog";
import { ProfileBanner } from "./profile-banner";
import { SOCIAL_LABELS, socialHrefs } from "./social-links";

const CHIP =
  "inline-flex h-9 items-center gap-2 border px-3 font-mono text-xs uppercase tracking-wider outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

/** Cover band on top; badge overlapping it on the left, identity and counts on the right. */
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
  const format = useFormatter();
  const name = profile.displayName || profile.username;
  const links = socialHrefs(profile.socialLinks);

  return (
    <header className="flex flex-col border-b border-foreground pb-10">
      <ProfileBanner
        username={profile.username}
        coverUrl={profile.coverUrl}
        showWork={showWork}
      />
      <div className="grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:px-6 lg:gap-14">
        {joined && (
          // zoom (not scale) so the smaller badge also takes less room in the grid.
          <div className="relative z-10 mx-auto -mt-20 w-fit max-w-full [zoom:0.85] md:mx-0 md:-mt-36">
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

        <div className={`flex min-w-0 flex-col gap-5 ${joined ? "" : "pt-8"}`}>
          <div>
            <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
              @{profile.username}
              {profile.isPrivate && (
                <Lock className="size-3.5" aria-label={t("private")} />
              )}
            </p>
            <h1 className="mt-1 font-sans text-4xl font-bold tracking-tight break-words md:text-6xl">
              {name}
            </h1>
          </div>

          {profile.bio && (
            <p className="max-w-prose text-base text-foreground/90">
              {profile.bio}
            </p>
          )}
          {!profile.bio && profile.isSelf && (
            <Link
              href="/account"
              className="w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {t("addBio")}
            </Link>
          )}
          {profile.bioPrivate && (
            <p className="max-w-prose border-l-2 border-foreground pl-3 text-sm text-muted-foreground">
              <span className="mb-0.5 block font-mono text-[0.65rem] uppercase tracking-wider">
                {t("forFollowers")}
              </span>
              {profile.bioPrivate}
            </p>
          )}

          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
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
            {joined && (
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {t("memberSince", {
                  date: format.dateTime(joined, {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }),
                })}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
            {links.map(({ network, href }) => (
              <a
                key={network}
                href={href}
                target="_blank"
                rel="noopener noreferrer me"
                className={`${CHIP} border-border hover:border-foreground`}
              >
                {SOCIAL_LABELS[network] ?? network}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
