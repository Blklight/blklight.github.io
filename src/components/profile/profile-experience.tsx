"use client";

import { Briefcase } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { CornerFrame } from "@/components/ui/corner-frame";
import { cn } from "@/lib/utils";
import type { Experience } from "@/types/api.types";
import { AddLink } from "./profile-about";

/** The experience tab: jobs newest first, period on the left, each job a framed card. */
export function ProfileExperience({
  experiences,
  isSelf,
}: {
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
  const duration = (start: string, end: string) => {
    const [sy, sm] = start.split("-").map(Number);
    const [ey, em] = end.split("-").map(Number);
    const total = (ey - sy) * 12 + (em - sm) + 1;
    const years = Math.floor(total / 12);
    const months = total % 12;
    return t("duration", {
      years,
      months,
      join: years && months ? "yes" : "no",
    });
  };

  if (jobs.length === 0)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Briefcase className="size-4" aria-hidden />
        {isSelf ? (
          <AddLink href="/profile/edit?tab=experience">
            {t("addExperience")}
          </AddLink>
        ) : (
          t("noExperience")
        )}
      </p>
    );

  return (
    <ol className="flex max-w-4xl flex-col gap-4">
      {jobs.map((job) => (
        <li
          key={`${job.company}-${job.start}-${job.title}`}
          className="grid gap-2 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground sm:whitespace-nowrap sm:pt-6">
            {month(job.start)}
            <span aria-hidden> — </span>
            {job.end ? (
              month(job.end)
            ) : (
              <span className="font-bold text-foreground">{t("present")}</span>
            )}
          </p>
          <CornerFrame
            cornerSize="sm"
            color={job.end ? undefined : "var(--foreground)"}
            cornerOpacity={job.end ? undefined : 1}
            withBackground={false}
            className="min-w-0 rounded-md bg-light p-5 dark:bg-dark book:bg-sepia"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-sans text-xl font-bold tracking-tight">
                  {job.title}
                </h3>
                <p className="mt-0.5 text-sm">
                  {job.company}
                  {job.location && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {job.location}
                    </span>
                  )}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 px-2 py-1 font-mono text-xs uppercase tracking-wider",
                  job.end
                    ? "border border-border text-muted-foreground"
                    : "bg-foreground text-background",
                )}
              >
                {job.end ? duration(job.start, job.end) : t("present")}
              </span>
            </div>
            {job.description && (
              <p className="mt-3 max-w-prose whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {job.description}
              </p>
            )}
          </CornerFrame>
        </li>
      ))}
    </ol>
  );
}
