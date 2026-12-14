"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { NETWORKS } from "@/components/profile/social-links";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys } from "@/features/profile/queries";
import { useAuthStore } from "@/store/useAuthStore";
import type { ApiResponse, ProfileMe } from "@/types/api.types";
import { type ProfileFormData, profileFormSchema } from "./schema";

export const toForm = (p: ProfileMe): ProfileFormData => ({
  displayName: p.displayName ?? "",
  username: p.username,
  bio: p.bio ?? "",
  bioPrivate: p.bioPrivate ?? "",
  links: Object.fromEntries(
    NETWORKS.map((n) => [n.key, p.socialLinks?.[n.key] ?? ""]),
  ),
});

const orNull = (v: string) => v.trim() || null;

/** The profile's text (identity, bios, links): one form across the Sobre and Links tabs. */
export function useProfileForm(profile: ProfileMe) {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toForm(profile),
  });

  const submit = form.handleSubmit(async (values) => {
    try {
      const saved = await updateMyProfile({
        displayName: orNull(values.displayName),
        bio: orNull(values.bio),
        bioPrivate: orNull(values.bioPrivate),
        socialLinks: Object.fromEntries(
          Object.entries(values.links)
            .map(([key, value]) => [key, value.trim()] as const)
            .filter(([, value]) => value),
        ),
        ...(values.username !== profile.username
          ? { username: values.username }
          : {}),
      });
      queryClient.setQueryData(profileKeys.me(), saved);
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      if (user && saved.username !== user.username)
        setUser({ ...user, username: saved.username });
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

  return { form, submit };
}
