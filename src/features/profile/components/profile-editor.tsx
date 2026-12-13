"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FieldError as RhfFieldError, useForm } from "react-hook-form";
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

const GROUP =
  "flex flex-col gap-4 border-t-2 border-foreground pt-3 [&>h2]:font-mono [&>h2]:text-xs [&>h2]:uppercase [&>h2]:tracking-widest [&>h2]:text-muted-foreground";

/** The public profile's text, edited where it shows: in the profile's side rail. */
export function ProfileEditor() {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(Boolean(user));
  if (!profile)
    return <p className="text-sm text-muted-foreground">{t("loading")}</p>;
  return <ProfileForm key={profile.username} profile={profile} />;
}

function ProfileForm({ profile }: { profile: ProfileMe }) {
  const t = useTranslations("account");
  const tp = useTranslations("profile");
  const message = useValidationMessage();
  const queryClient = useQueryClient();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toForm(profile),
  });
  const { errors, isDirty, isSubmitting, isSubmitSuccessful } = form.formState;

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
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      if (user && saved.username !== user.username) {
        setUser({ ...user, username: saved.username });
        router.replace(`/${saved.username}?edit=1`);
      }
      form.reset(toForm(saved));
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        form.setError("username", { message: t("usernameTaken") });
        return;
      }
      const body = isAxiosError(error)
        ? (error.response?.data as ApiResponse<null> | undefined)
        : undefined;
      form.setError("root", {
        message: body?.error?.message ?? t("profileSaveError"),
      });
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
        <Textarea id={`profile-${name}`} rows={4} {...form.register(name)} />
      ) : (
        <Input id={`profile-${name}`} {...form.register(name)} />
      )}
      {hint && <FieldDescription>{hint}</FieldDescription>}
      {err(errors[name], name)}
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      <section className={GROUP}>
        <h2>{t("identity")}</h2>
        <FieldGroup className="gap-4">
          {text("displayName", t("displayName"))}
          {text("username", t("username"), t("usernameHint"))}
        </FieldGroup>
      </section>
      <section className={GROUP}>
        <h2>{tp("about")}</h2>
        <FieldGroup className="gap-4">
          {text("bio", t("bio"), t("bioHint"), true)}
          {text("bioPrivate", t("bioPrivate"), t("bioPrivateHint"), true)}
        </FieldGroup>
      </section>
      <section className={GROUP}>
        <h2>{tp("links")}</h2>
        <FieldGroup className="gap-4">
          {text("website", t("website"))}
          {text("github", "GitHub")}
          {text("twitter", "X / Twitter")}
          {text("linkedin", "LinkedIn")}
          {text("instagram", "Instagram")}
          {text("bluesky", "Bluesky")}
        </FieldGroup>
      </section>

      <div className="sticky bottom-0 -mx-2 flex flex-col gap-2 border-t-2 border-foreground bg-background px-2 py-3">
        <p aria-live="polite" className="min-h-4 font-mono text-xs">
          {errors.root ? (
            <span className="text-destructive">{errors.root.message}</span>
          ) : (
            isSubmitSuccessful &&
            !isDirty && (
              <span className="text-muted-foreground">{t("profileSaved")}</span>
            )
          )}
        </p>
        <div className="flex gap-2">
          <Button
            type="submit"
            className="flex-1 rounded-xs"
            disabled={!isDirty || isSubmitting}
          >
            {isSubmitting ? t("saving") : t("save")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="rounded-xs"
            disabled={!isDirty || isSubmitting}
            onClick={() => form.reset()}
          >
            {t("discard")}
          </Button>
        </div>
      </div>
    </form>
  );
}
