"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Passport } from "@/components/assessment/passport";
import { Skeleton } from "@/components/ui/skeleton";
import { usePassport, useSetResultPublic } from "@/features/assessment/queries";
import type { ProfilePublic } from "@/types/api.types";

/** Someone's graded tutorials; their owner also chooses which ones visitors see. */
export function ProfilePassport({
  profile,
  joined,
}: {
  profile: ProfilePublic;
  joined: Date | null;
}) {
  const t = useTranslations("assessment");
  const { username, displayName, avatarUrl, isSelf } = profile;
  const { data, isError } = usePassport(username);
  const setPublic = useSetResultPublic(username);
  if (isError)
    return (
      <p role="alert" className="text-sm">
        {t("passportError")}
      </p>
    );
  if (!data) return <Skeleton className="h-96 w-full" />;
  return (
    <Passport
      person={{ name: displayName || username, username, avatarUrl, joined }}
      items={data}
      isSelf={isSelf}
      onPublicChange={
        isSelf
          ? (documentId, isPublic) =>
              setPublic.mutate(
                { documentId, isPublic },
                { onError: () => toast.error(t("publicError")) },
              )
          : undefined
      }
    />
  );
}
