"use client";

import { Camera, Check, ImageIcon, Lock, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/badge";
import { FollowButton } from "@/components/reader/author-more";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AvatarSection } from "@/features/profile/components/avatar-section";
import { CoverSection } from "@/features/profile/components/cover-section";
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
  editing = false,
  onEditingChange,
}: {
  profile: ProfilePublic;
  /** Null when the copy is redacted (private profile the viewer may not see). */
  joined: Date | null;
  showWork: boolean;
  /** Owner's in-place edit mode. */
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
}) {
  const t = useTranslations("profile");
  const name = profile.displayName || profile.username;

  return (
    <header className="flex flex-col pb-4">
      <div className="relative">
        <ProfileBanner
          username={profile.username}
          coverUrl={profile.coverUrl}
          coverSettings={profile.coverSettings}
          showWork={showWork}
          // Bleed through the page padding (main: px-4 py-4, md: px-10 py-6).
          className="-mx-4 -mt-4 w-auto border-x-0 border-t-0 md:-mx-10 md:-mt-6"
        />
        {editing && (
          <EditDialog
            label={t("editCover")}
            icon={<ImageIcon className="size-4" aria-hidden />}
            className="absolute top-3 right-0 md:top-auto md:bottom-4"
          >
            <CoverSection username={profile.username} />
          </EditDialog>
        )}
      </div>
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
            {editing && (
              <EditDialog
                label={t("editPhoto")}
                icon={<Camera className="size-4" aria-hidden />}
                className="absolute -bottom-12 left-1/2 -translate-x-1/2"
              >
                <AvatarSection username={profile.username} />
              </EditDialog>
            )}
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
              <button
                type="button"
                aria-pressed={editing}
                onClick={() => onEditingChange?.(!editing)}
                className={`${CHIP} cursor-pointer border-foreground bg-foreground text-background`}
              >
                {editing ? (
                  <Check className="size-4" aria-hidden />
                ) : (
                  <Pencil className="size-4" aria-hidden />
                )}
                {editing ? t("doneEditing") : t("editProfile")}
              </button>
            ) : (
              <FollowButton username={profile.username} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

/** A small ink button over the cover or the badge that opens that image's editor. */
function EditDialog({
  label,
  icon,
  className,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger
        className={`${CHIP} z-20 cursor-pointer border-foreground bg-foreground text-background ${className ?? ""}`}
      >
        {icon}
        {label}
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto rounded-xs sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
