"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys, useCurrentProfile } from "@/features/profile/queries";
import type { FollowRequest } from "@/types/api.types";
import { acceptFollowRequest, rejectFollowRequest } from "../api";
import { accountKeys, useFollowRequests } from "../queries";
import { AccountHeading, SettingsSection } from "./account-shell";

export function PrivacyPanel() {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const { data: profile } = useCurrentProfile(true);
  const [busy, setBusy] = useState(false);

  const setPrivate = async (isPrivate: boolean) => {
    setBusy(true);
    try {
      const saved = await updateMyProfile({ isPrivate });
      queryClient.setQueryData(profileKeys.me(), saved);
      toast.success(isPrivate ? t("nowPrivate") : t("nowPublic"));
    } catch {
      toast.error(t("profileSaveError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AccountHeading title={t("privacyTitle")} lead={t("privacyLead")} />
      <SettingsSection title={t("visibility")}>
        <div className="flex items-start justify-between gap-6">
          <span>
            <span className="block font-medium">{t("privateProfile")}</span>
            <span className="block text-sm text-muted-foreground">
              {t("privateProfileHint")}
            </span>
          </span>
          <Switch
            checked={profile?.isPrivate ?? false}
            disabled={!profile || busy}
            onCheckedChange={(checked) => void setPrivate(checked)}
            aria-label={t("privateProfile")}
          />
        </div>
      </SettingsSection>
      <SettingsSection title={t("requests")} lead={t("requestsLead")}>
        <FollowRequests />
      </SettingsSection>
    </>
  );
}

function FollowRequests() {
  const t = useTranslations("account");
  const { data, isPending, isError } = useFollowRequests();

  if (isPending)
    return <p className="text-sm text-muted-foreground">{t("loading")}</p>;
  if (isError)
    return <p className="text-sm text-destructive">{t("requestsError")}</p>;
  if (data.length === 0)
    return <p className="text-sm text-muted-foreground">{t("noRequests")}</p>;

  return (
    <ul className="divide-y divide-border border-y border-border">
      {data.map((request) => (
        <RequestRow key={request.id} request={request} />
      ))}
    </ul>
  );
}

function RequestRow({ request }: { request: FollowRequest }) {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { follower } = request;
  const name = follower.displayName || `@${follower.username}`;

  const decide = async (accept: boolean) => {
    setBusy(true);
    try {
      await (accept ? acceptFollowRequest : rejectFollowRequest)(request.id);
      queryClient.setQueryData<FollowRequest[]>(
        accountKeys.followRequests(),
        (list) => list?.filter((r) => r.id !== request.id),
      );
      toast.success(accept ? t("accepted", { name }) : t("rejected", { name }));
    } catch {
      toast.error(t("requestsError"));
      setBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Avatar className="size-10 rounded-xs">
        <AvatarImage
          src={follower.avatarUrl ?? undefined}
          alt=""
          className="rounded-xs"
        />
        <AvatarFallback className="rounded-xs">
          {follower.username.slice(0, 1).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <Link
        href={`/${follower.username}`}
        className="min-w-0 flex-1 text-sm underline-offset-4 hover:underline"
      >
        <span className="block truncate font-medium">{name}</span>
        <span className="block truncate text-muted-foreground">
          @{follower.username}
        </span>
      </Link>
      <div className="flex gap-2">
        <Button
          size="sm"
          className="rounded-xs"
          disabled={busy}
          onClick={() => void decide(true)}
          aria-label={t("acceptLabel", { name })}
        >
          {t("accept")}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="rounded-xs"
          disabled={busy}
          onClick={() => void decide(false)}
          aria-label={t("rejectLabel", { name })}
        >
          {t("reject")}
        </Button>
      </div>
    </li>
  );
}
