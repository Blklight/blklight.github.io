"use client";

import { useTranslations } from "next-intl";
import { ProfileBanner } from "@/components/profile/profile-banner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCurrentProfile } from "@/features/profile/queries";
import { ImageField } from "./image-field";

/** Profile photo: a square WebP of at most 512px made by the API, or an external URL. */
export function AvatarSection({ username }: { username: string }) {
  const t = useTranslations("account");
  const { data: profile } = useCurrentProfile(true);
  const value = profile?.avatarUrl ?? null;

  return (
    <ImageField
      field="avatarUrl"
      value={value}
      purpose="avatar"
      toastKind="photo"
      inline
      copy={{
        upload: t("uploadPhoto"),
        updated: t("photoUpdated"),
        removed: t("photoRemoved"),
        saveError: t("photoSaveError"),
        hint: t("photoHint"),
        urlLabel: t("urlLabel"),
      }}
      preview={
        <Avatar className="size-24 rounded-xs">
          <AvatarImage src={value ?? undefined} alt="" className="rounded-xs" />
          <AvatarFallback className="rounded-xs text-2xl">
            {username.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      }
    />
  );
}

/** Profile cover: the band on top of the public profile. Without one, the profile shows a collage of the author's covers. */
export function CoverSection({ username }: { username: string }) {
  const t = useTranslations("account");
  const { data: profile } = useCurrentProfile(true);
  const value = profile?.coverUrl ?? null;

  return (
    <ImageField
      field="coverUrl"
      value={value}
      purpose="editor"
      toastKind="cover"
      copy={{
        upload: t("uploadCover"),
        updated: t("coverUpdated"),
        removed: t("coverRemoved"),
        saveError: t("coverSaveError"),
        hint: t("coverHint"),
        urlLabel: t("coverUrlLabel"),
      }}
      preview={
        <ProfileBanner
          username={username}
          coverUrl={value}
          showWork={false}
          className="md:h-44"
        />
      }
    />
  );
}
