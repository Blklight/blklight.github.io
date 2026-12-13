"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type FieldError as RhfFieldError, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys, useCurrentProfile } from "@/features/profile/queries";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, ProfileMe } from "@/types/api.types";
import { type ProfileFormData, profileFormSchema } from "../schema";
import { AccountHeading, SettingsSection } from "./account-shell";
import { AvatarSection } from "./avatar-section";
import { CoverSection } from "./cover-section";

const toForm = (p: ProfileMe): ProfileFormData => ({
  displayName: p.displayName ?? "",
  username: p.username,
  bio: p.bio ?? "",
  bioPrivate: p.bioPrivate ?? "",
  twitter: p.socialLinks?.twitter ?? "",
  github: p.socialLinks?.github ?? "",
  linkedin: p.socialLinks?.linkedin ?? "",
  instagram: p.socialLinks?.instagram ?? "",
  bluesky: p.socialLinks?.bluesky ?? "",
  website: p.socialLinks?.website ?? "",
});

const orNull = (v: string) => v.trim() || null;
const orUndefined = (v: string) => v.trim() || undefined;

export function ProfilePanel() {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(Boolean(user));
  if (!user) return null;

  return (
    <>
      <AccountHeading title={t("profileTitle")} lead={t("profileLead")} />
      <SettingsSection title={t("photo")}>
        <AvatarSection username={user.username} />
      </SettingsSection>
      <SettingsSection title={t("cover")} lead={t("coverLead")}>
        <CoverSection username={user.username} />
      </SettingsSection>
      {profile ? (
        <ProfileForm key={profile.username} profile={profile} />
      ) : (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      )}
    </>
  );
}

function ProfileForm({ profile }: { profile: ProfileMe }) {
  const t = useTranslations("account");
  const message = useValidationMessage();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toForm(profile),
  });
  const { errors, isDirty, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      const saved = await updateMyProfile({
        displayName: orNull(values.displayName),
        bio: orNull(values.bio),
        bioPrivate: orNull(values.bioPrivate),
        socialLinks: {
          twitter: orUndefined(values.twitter),
          github: orUndefined(values.github),
          linkedin: orUndefined(values.linkedin),
          instagram: orUndefined(values.instagram),
          bluesky: orUndefined(values.bluesky),
          website: orUndefined(values.website),
        },
        ...(values.username !== profile.username
          ? { username: values.username }
          : {}),
      });
      queryClient.setQueryData(profileKeys.me(), saved);
      if (user && saved.username !== user.username)
        setUser({ ...user, username: saved.username });
      form.reset(toForm(saved));
      toast.success(t("profileSaved"));
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        form.setError("username", { message: t("usernameTaken") });
        return;
      }
      const body = isAxiosError(error)
        ? (error.response?.data as ApiResponse<null> | undefined)
        : undefined;
      toast.error(body?.error?.message ?? t("profileSaveError"));
    }
  });

  const err = (e?: RhfFieldError, field?: string) =>
    e && <FieldError>{message(e.message, field)}</FieldError>;

  const text = (
    name: keyof ProfileFormData,
    label: string,
    hint?: string,
    multiline = false,
  ) => (
    <Field>
      <FieldLabel htmlFor={`profile-${name}`}>{label}</FieldLabel>
      {multiline ? (
        <Textarea id={`profile-${name}`} rows={3} {...form.register(name)} />
      ) : (
        <Input id={`profile-${name}`} {...form.register(name)} />
      )}
      {hint && <FieldDescription>{hint}</FieldDescription>}
      {err(errors[name], name)}
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="pb-6">
      <SettingsSection title={t("identity")} lead={t("identityLead")}>
        <FieldGroup>
          {text("displayName", t("displayName"))}
          {text("username", t("username"), t("usernameHint"))}
          {text("bio", t("bio"), t("bioHint"), true)}
          {text("bioPrivate", t("bioPrivate"), t("bioPrivateHint"), true)}
        </FieldGroup>
      </SettingsSection>

      <SettingsSection title={t("links")} lead={t("linksLead")}>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          {text("website", t("website"))}
          {text("github", "GitHub")}
          {text("twitter", "X / Twitter")}
          {text("linkedin", "LinkedIn")}
          {text("instagram", "Instagram")}
          {text("bluesky", "Bluesky")}
        </FieldGroup>
      </SettingsSection>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-4 border-t border-border bg-background/90 px-4 py-3 backdrop-blur">
        <Link
          href={`/${profile.username}`}
          className="text-sm underline-offset-4 hover:underline"
        >
          {t("viewProfile")}
        </Link>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            className="rounded-xs"
            disabled={!isDirty || isSubmitting}
            onClick={() => form.reset()}
          >
            {t("discard")}
          </Button>
          <Button
            type="submit"
            className="rounded-xs"
            disabled={!isDirty || isSubmitting}
          >
            {isSubmitting ? t("saving") : t("save")}
          </Button>
        </div>
      </div>
    </form>
  );
}
