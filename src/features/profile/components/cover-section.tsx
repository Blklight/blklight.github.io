"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, ImageIcon, SlidersHorizontal } from "lucide-react";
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
import {
  PROFILE_DOCS_PARAMS,
  profileKeys,
  useAuthorDocuments,
  useCurrentProfile,
} from "@/features/profile/queries";
import { cn } from "@/lib/utils";
import { ImageField } from "./image-field";

type Pane = "image" | "look";
type Source = "upload" | "document";

/**
 * Profile cover, edited on the page: the band stays pinned on top while the
 * Imagem pane picks the picture (upload or a document's cover) and the
 * Aparência pane tunes its look, like a document cover.
 */
export function CoverSection({ username }: { username: string }) {
  const t = useTranslations("account");
  const te = useTranslations("profileEdit");
  const queryClient = useQueryClient();
  const { data: profile } = useCurrentProfile(true);
  const value = profile?.coverUrl ?? null;
  const stored = {
    ...DEFAULT_COVER_SETTINGS,
    ...(profile?.coverSettings as Partial<CoverImageSettings> | null),
  };
  const [pane, setPane] = useState<Pane>("image");
  const [source, setSource] = useState<Source>("upload");
  /** Unsaved look; null while it matches the stored one. */
  const [draft, setDraft] = useState<CoverImageSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const { data: docs } = useAuthorDocuments(username, PROFILE_DOCS_PARAMS, {
    enabled: source === "document",
  });
  const docCovers = (docs?.pages[0]?.items ?? []).filter(
    (item): item is typeof item & { coverImageUrl: string } =>
      Boolean(item.coverImageUrl),
  );

  const save = async (
    patch: { coverUrl?: string; coverSettings?: Record<string, unknown> },
    success: string,
  ) => {
    setBusy(true);
    try {
      const saved = await updateMyProfile(patch);
      queryClient.setQueryData(profileKeys.me(), saved);
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      setDraft(null);
      toast.success(success);
    } catch {
      toast.error(t("coverSaveError"));
    } finally {
      setBusy(false);
    }
  };

  const tab = (id: Pane, label: string, Icon: typeof ImageIcon) => (
    <button
      type="button"
      role="tab"
      aria-selected={pane === id}
      disabled={id === "look" && !value}
      onClick={() => setPane(id)}
      className={cn(
        "flex h-10 flex-1 items-center justify-center gap-2 border-r border-foreground font-mono text-xs uppercase tracking-wider outline-none last:border-r-0 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        pane === id ? "bg-foreground text-background" : "hover:bg-muted",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </button>
  );

  return (
    <div>
      <div className="sticky top-14 z-10 bg-background pb-3">
        <ProfileBanner
          username={username}
          coverUrl={value}
          coverSettings={draft ?? stored}
          showWork
          className="md:h-56"
        />
      </div>
      <div className="border border-foreground">
        <div
          role="tablist"
          aria-label={t("cover")}
          className="flex border-b border-foreground"
        >
          {tab("image", te("coverImage"), ImageIcon)}
          {tab("look", t("coverLook"), SlidersHorizontal)}
        </div>

        {pane === "image" ? (
          <div className="flex flex-col gap-4 p-4">
            <div
              role="radiogroup"
              aria-label={te("coverSource")}
              className="flex flex-wrap gap-x-6 gap-y-2"
            >
              {(["upload", "document"] as const).map((id) => (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <input
                    type="radio"
                    name="cover-source"
                    checked={source === id}
                    onChange={() => setSource(id)}
                    className="size-4 accent-foreground"
                  />
                  {te(id === "upload" ? "sourceUpload" : "sourceDocument")}
                </label>
              ))}
            </div>
            {source === "upload" ? (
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
                preview={null}
              />
            ) : docCovers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {te("noDocCovers")}
              </p>
            ) : (
              <ul
                aria-label={te("docCovers")}
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                {docCovers.map((doc) => {
                  const on = value === doc.coverImageUrl;
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        disabled={busy}
                        onClick={() =>
                          void save(
                            { coverUrl: doc.coverImageUrl },
                            t("coverUpdated"),
                          )
                        }
                        className={cn(
                          "relative w-full text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-foreground",
                          on && "outline-2 outline-solid outline-foreground",
                        )}
                      >
                        {/* biome-ignore lint/performance/noImgElement: author cover thumbnails from any host */}
                        <img
                          src={doc.coverImageUrl}
                          alt=""
                          className="aspect-video w-full border border-foreground object-cover"
                        />
                        <span className="mt-1 block truncate text-xs">
                          {doc.title}
                        </span>
                        {on && (
                          <Check
                            aria-hidden
                            className="absolute top-1.5 right-1.5 size-5 rounded-xs bg-foreground p-0.5 text-background"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          value && (
            <>
              <CoverLookPanel
                coverImage={value}
                settings={draft ?? stored}
                onSettingsChange={setDraft}
                card
              />
              <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-foreground bg-background p-3">
                <Button
                  variant="ghost"
                  className="rounded-xs"
                  disabled={busy || !draft}
                  onClick={() => setDraft(null)}
                >
                  {t("cancel")}
                </Button>
                <Button
                  className="rounded-xs"
                  disabled={busy || !draft}
                  onClick={() =>
                    draft &&
                    void save(
                      {
                        coverSettings: draft as unknown as Record<
                          string,
                          unknown
                        >,
                      },
                      t("coverLookSaved"),
                    )
                  }
                >
                  {busy ? t("saving") : te("saveLook")}
                </Button>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
