"use client";

import { Briefcase } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { Experience } from "@/types/api.types";
import { AddLink } from "./profile-about";

/** The experience tab: jobs newest first, period on the left, the job on the right. */
export function ProfileExperience({
  username,
  experiences,
  isSelf,
}: {
  username: string;
  experiences: Experience[];
  isSelf: boolean;
}) {
  const t = useTranslations("profile");
  const format = useFormatter();
  const jobs = [...experiences].sort((a, b) => b.start.localeCompare(a.start));
  const month = (value: string) =>
    format.dateTime(new Date(`${value}-01T00:00:00Z`), {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  if (jobs.length === 0)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Briefcase className="size-4" aria-hidden />
        {isSelf ? (
          <AddLink href={`/${username}?tab=experience&edit=1`}>
            {t("addExperience")}
          </AddLink>
        ) : (
          t("noExperience")
        )}
      </p>
    );

  return (
    <ol className="flex max-w-4xl flex-col">
      {jobs.map((job) => (
        <li
          key={`${job.company}-${job.start}-${job.title}`}
          className="grid gap-2 border-t border-border py-6 first:border-t-0 first:pt-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {month(job.start)}
            <span aria-hidden> — </span>
            {job.end ? (
              month(job.end)
            ) : (
              <span className="text-foreground">{t("present")}</span>
            )}
          </p>
          <div className="min-w-0">
            <h3 className="font-sans text-xl font-bold tracking-tight">
              {job.title}
            </h3>
            <p className="mt-0.5 text-sm">
              {job.company}
              {job.location && (
                <span className="text-muted-foreground"> · {job.location}</span>
              )}
            </p>
            {job.description && (
              <p className="mt-3 max-w-prose whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {job.description}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
