"use client";

import { useTranslations } from "next-intl";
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
