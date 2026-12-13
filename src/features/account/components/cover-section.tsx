"use client";

import { useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import {
  type CoverImageSettings,
  DEFAULT_COVER_SETTINGS,
} from "@/components/document/cover-image-editor";
import { CoverLookPanel } from "@/components/document/cover-look-panel";
import { ProfileBanner } from "@/components/profile/profile-banner";
import { Button } from "@/components/ui/button";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys, useCurrentProfile } from "@/features/profile/queries";
import { ImageField } from "./image-field";

/** Profile cover: the band on top of the public profile, with the same look options as a document cover. */
export function CoverSection({ username }: { username: string }) {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const { data: profile } = useCurrentProfile(true);
  const value = profile?.coverUrl ?? null;
  const stored = {
    ...DEFAULT_COVER_SETTINGS,
    ...(profile?.coverSettings as Partial<CoverImageSettings> | null),
  };
  /** Unsaved look while the panel is open; null when closed. */
  const [draft, setDraft] = useState<CoverImageSettings | null>(null);
  const [busy, setBusy] = useState(false);

  const saveLook = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      const saved = await updateMyProfile({
        coverSettings: draft as unknown as Record<string, unknown>,
      });
      queryClient.setQueryData(profileKeys.me(), saved);
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      setDraft(null);
      toast.success(t("coverLookSaved"));
    } catch {
      toast.error(t("coverSaveError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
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
            coverSettings={draft ?? stored}
            showWork={false}
            className="md:h-56"
          />
        }
      />
      {value && !draft && (
        <Button
          variant="outline"
          className="w-fit rounded-xs"
          onClick={() => setDraft(stored)}
        >
          <SlidersHorizontal className="size-4" />
          {t("coverLook")}
        </Button>
      )}
      {value && draft && (
        <div className="border border-border">
          <div className="max-h-[26rem] overflow-y-auto">
            <CoverLookPanel
              coverImage={value}
              settings={draft}
              onSettingsChange={setDraft}
              card
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-border p-3">
            <Button
              variant="ghost"
              className="rounded-xs"
              disabled={busy}
              onClick={() => setDraft(null)}
            >
              {t("cancel")}
            </Button>
            <Button
              className="rounded-xs"
              disabled={busy}
              onClick={() => void saveLook()}
            >
              {busy ? t("saving") : t("save")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
