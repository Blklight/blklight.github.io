"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ImageUp, Link2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys } from "@/features/profile/queries";
import {
  IMAGE_ACCEPT,
  type UploadPurpose,
  uploadWithToast,
  useUploadToast,
} from "@/features/uploads/api";
import { cn } from "@/lib/utils";

interface ImageFieldCopy {
  upload: string;
  updated: string;
  removed: string;
  saveError: string;
  hint: string;
  urlLabel: string;
}

/**
 * One profile image (photo or cover): upload a file, remove it, or paste an
 * external link, which stays tucked away until asked for.
 */
export function ImageField({
  field,
  value,
  purpose,
  toastKind,
  copy,
  preview,
  inline = false,
}: {
  field: "avatarUrl" | "coverUrl";
  value: string | null;
  purpose: UploadPurpose;
  toastKind: "photo" | "cover";
  copy: ImageFieldCopy;
  preview: React.ReactNode;
  /** Preview beside the controls (small square photo) instead of above them (wide cover). */
  inline?: boolean;
}) {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const [url, setUrl] = useState("");
  const [pasting, setPasting] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadToast = useUploadToast(toastKind);

  const save = async (next: string | null, success?: string) => {
    setBusy(true);
    try {
      await updateMyProfile({ [field]: next });
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      setUrl("");
      setPasting(false);
      if (success) toast.success(success);
    } catch {
      toast.error(copy.saveError);
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File) => {
    setBusy(true);
    const uploaded = await uploadWithToast(file, purpose, uploadToast);
    if (uploaded) await save(uploaded.url);
    else setBusy(false);
  };

  const validUrl = /^https?:\/\/\S+$/.test(url.trim());

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        inline && "sm:flex-row sm:items-center sm:gap-6",
      )}
    >
      {preview}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            className="rounded-xs"
            disabled={busy}
            onClick={() => fileInput.current?.click()}
          >
            <ImageUp className="size-4" />
            {busy ? t("saving") : copy.upload}
          </Button>
          <Button
            variant="ghost"
            className="rounded-xs"
            disabled={busy}
            aria-expanded={pasting}
            onClick={() => setPasting((open) => !open)}
          >
            <Link2 className="size-4" />
            {t("pasteLink")}
          </Button>
          {value && (
            <Button
              variant="ghost"
              className="rounded-xs text-muted-foreground"
              disabled={busy}
              onClick={() => void save(null, copy.removed)}
            >
              {t("remove")}
            </Button>
          )}
        </div>
        {pasting && (
          <div className="flex gap-2">
            <Input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={t("urlPlaceholder")}
              aria-label={copy.urlLabel}
              disabled={busy}
              autoFocus
            />
            <Button
              variant="outline"
              className="rounded-xs"
              disabled={busy || !validUrl}
              onClick={() => void save(url.trim(), copy.updated)}
            >
              {t("useUrl")}
            </Button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">{copy.hint}</p>
      </div>
    </div>
  );
}
