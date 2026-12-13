"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateMyProfile } from "@/features/profile/api";
import { profileKeys, useCurrentProfile } from "@/features/profile/queries";
import { useAuthStore } from "@/store/useAuthStore";
import type { Experience } from "@/types/api.types";
import { AccountHeading } from "./account-shell";

const EMPTY: Experience = {
  title: "",
  company: "",
  location: "",
  start: "",
  end: null,
  description: "",
};

const byStartDesc = (a: Experience, b: Experience) =>
  b.start.localeCompare(a.start);

/** Problems with one job, keyed by field; empty when it can be saved. */
export function jobErrors(job: Experience) {
  const errors: Partial<Record<keyof Experience, "required" | "order">> = {};
  if (!job.title.trim()) errors.title = "required";
  if (!job.company.trim()) errors.company = "required";
  if (!job.start) errors.start = "required";
  if (job.end !== null && !job.end) errors.end = "required";
  if (job.end && job.start && job.end < job.start) errors.end = "order";
  return errors;
}

const clean = (job: Experience): Experience => ({
  title: job.title.trim(),
  company: job.company.trim(),
  location: job.location?.trim() || null,
  start: job.start,
  end: job.end,
  description: job.description?.trim() || null,
});

export function ExperiencePanel() {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const { data: profile } = useCurrentProfile(Boolean(user));
  /** Index being edited; -1 is a new job; null is no form open. */
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  if (!profile)
    return <p className="text-sm text-muted-foreground">{t("loading")}</p>;
  const jobs = [...(profile.experiences ?? [])].sort(byStartDesc);

  const persist = async (next: Experience[]) => {
    setBusy(true);
    try {
      const saved = await updateMyProfile({
        experiences: next.sort(byStartDesc),
      });
      queryClient.setQueryData(profileKeys.me(), saved);
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      setEditing(null);
      toast.success(t("jobsSaved"));
    } catch {
      toast.error(t("jobsSaveError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AccountHeading title={t("experienceTitle")} lead={t("experienceLead")} />
      <div className="border-t border-border pt-2">
        {jobs.length === 0 && editing === null && (
          <p className="mb-4 text-sm text-muted-foreground">{t("noJobs")}</p>
        )}
        <ul className="flex flex-col">
          {jobs.map((job, index) =>
            editing === index ? (
              <li key={`${job.start}-${job.company}-${job.title}`}>
                <JobForm
                  initial={job}
                  busy={busy}
                  onCancel={() => setEditing(null)}
                  onSave={(next) =>
                    void persist(jobs.map((j, i) => (i === index ? next : j)))
                  }
                />
              </li>
            ) : (
              <JobRow
                key={`${job.start}-${job.company}-${job.title}`}
                job={job}
                disabled={busy || editing !== null}
                onEdit={() => setEditing(index)}
                onRemove={() =>
                  void persist(jobs.filter((_, i) => i !== index))
                }
              />
            ),
          )}
        </ul>
        {editing === -1 ? (
          <JobForm
            initial={EMPTY}
            busy={busy}
            onCancel={() => setEditing(null)}
            onSave={(next) => void persist([...jobs, next])}
          />
        ) : (
          <Button
            variant="outline"
            className="mt-4 rounded-xs"
            disabled={busy || editing !== null || jobs.length >= 20}
            onClick={() => setEditing(-1)}
          >
            <Plus className="size-4" />
            {t("addJob")}
          </Button>
        )}
      </div>
    </>
  );
}

function JobRow({
  job,
  disabled,
  onEdit,
  onRemove,
}: {
  job: Experience;
  disabled: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations("account");
  const tp = useTranslations("profile");
  const format = useFormatter();
  const month = (value: string) =>
    format.dateTime(new Date(`${value}-01T00:00:00Z`), {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  return (
    <li className="flex items-start justify-between gap-4 border-b border-border py-4">
      <div className="min-w-0">
        <p className="font-medium">{job.title}</p>
        <p className="text-sm">
          {job.company}
          {job.location && (
            <span className="text-muted-foreground"> · {job.location}</span>
          )}
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          {month(job.start)} – {job.end ? month(job.end) : tp("present")}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xs"
          disabled={disabled}
          onClick={onEdit}
          aria-label={`${t("editJob")}: ${job.title}`}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xs"
          disabled={disabled}
          onClick={onRemove}
          aria-label={`${t("remove")}: ${job.title}`}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
}

function JobForm({
  initial,
  busy,
  onSave,
  onCancel,
}: {
  initial: Experience;
  busy: boolean;
  onSave: (job: Experience) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("account");
  const [job, setJob] = useState<Experience>(initial);
  const [tried, setTried] = useState(false);
  const id = useId();
  const errors = tried ? jobErrors(job) : {};
  const set = (patch: Partial<Experience>) =>
    setJob((j) => ({ ...j, ...patch }));

  const field = (
    key: "title" | "company" | "location",
    label: string,
    max: number,
  ) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-${key}`} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={`${id}-${key}`}
        value={job[key] ?? ""}
        maxLength={max}
        aria-invalid={Boolean(errors[key])}
        onChange={(e) => set({ [key]: e.target.value })}
      />
      {errors[key] && (
        <span className="text-xs font-normal text-destructive">
          {t("required")}
        </span>
      )}
    </div>
  );

  return (
    <form
      className="mt-4 flex flex-col gap-4 border border-border p-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (Object.keys(jobErrors(job)).length === 0) onSave(clean(job));
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field("title", t("jobTitle"), 80)}
        {field("company", t("company"), 80)}
        {field("location", t("location"), 60)}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-start`} className="text-sm font-medium">
            {t("start")}
          </label>
          <Input
            id={`${id}-start`}
            type="month"
            value={job.start}
            aria-invalid={Boolean(errors.start)}
            onChange={(e) => set({ start: e.target.value })}
          />
          {errors.start && (
            <span className="text-xs font-normal text-destructive">
              {t("required")}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-end`} className="text-sm font-medium">
            {t("end")}
          </label>
          <Input
            id={`${id}-end`}
            type="month"
            value={job.end ?? ""}
            disabled={job.end === null}
            aria-invalid={Boolean(errors.end)}
            onChange={(e) => set({ end: e.target.value })}
          />
          {errors.end && (
            <span className="text-xs font-normal text-destructive">
              {errors.end === "order" ? t("endBeforeStart") : t("required")}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id={`${id}-current`}
          checked={job.end === null}
          onCheckedChange={(checked) => set({ end: checked ? null : "" })}
        />
        <label htmlFor={`${id}-current`} className="text-sm">
          {t("current")}
        </label>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-description`} className="text-sm font-medium">
          {t("description")}
        </label>
        <Textarea
          id={`${id}-description`}
          rows={3}
          maxLength={500}
          value={job.description ?? ""}
          onChange={(e) => set({ description: e.target.value })}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          className="rounded-xs"
          onClick={onCancel}
          disabled={busy}
        >
          {t("cancel")}
        </Button>
        <Button type="submit" className="rounded-xs" disabled={busy}>
          {busy ? t("saving") : t("saveJob")}
        </Button>
      </div>
    </form>
  );
}
