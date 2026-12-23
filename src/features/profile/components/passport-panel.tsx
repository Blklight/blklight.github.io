"use client";

import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { GRADE_INK, gradeOf } from "@/features/assessment/grade";
import { usePassport, useSetResultPublic } from "@/features/assessment/queries";
import { cn } from "@/lib/utils";
import { EditBlock } from "./edit-block";

/** Which graded tutorials visitors see on the profile. Each switch saves by itself. */
export function PassportPanel({ username }: { username: string }) {
  const t = useTranslations("assessment");
  const te = useTranslations("profileEdit");
  const format = useFormatter();
  const { data: items, isError } = usePassport(username);
  const setPublic = useSetResultPublic(username);

  return (
    <EditBlock title={t("passport")} lead={te("passportLead")}>
      {isError ? (
        <p role="alert" className="text-sm">
          {t("passportError")}
        </p>
      ) : !items ? (
        <Skeleton className="h-40 w-full" />
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("emptySelf")}</p>
      ) : (
        <ul className="border-y border-foreground">
          {items.map(({ documentId, title, percent, submittedAt, own }) => (
            <li
              key={documentId}
              className="border-b border-border last:border-b-0"
            >
              <label
                htmlFor={`public-${documentId}`}
                className="flex cursor-pointer items-center gap-4 py-4"
              >
                <span
                  aria-hidden
                  className={cn(
                    GRADE_INK[gradeOf(percent)],
                    "grid size-12 shrink-0 place-items-center bg-(--grade) text-2xl font-bold",
                  )}
                >
                  {gradeOf(percent)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-semibold">
                    {title}
                  </span>
                  <span className="block font-mono text-xs text-muted-foreground">
                    {percent}% ·{" "}
                    {format.dateTime(new Date(submittedAt), {
                      dateStyle: "medium",
                    })}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="hidden font-mono text-xs text-muted-foreground sm:block"
                >
                  {t("showOnProfile")}
                </span>
                <Switch
                  id={`public-${documentId}`}
                  aria-label={`${t("showOnProfile")}: ${title}`}
                  checked={own?.isPublic ?? false}
                  onCheckedChange={(isPublic) =>
                    setPublic.mutate(
                      { documentId, isPublic },
                      { onError: () => toast.error(t("publicError")) },
                    )
                  }
                />
              </label>
            </li>
          ))}
        </ul>
      )}
    </EditBlock>
  );
}
