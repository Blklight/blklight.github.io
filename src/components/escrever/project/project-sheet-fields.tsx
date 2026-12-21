"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type Control, useController } from "react-hook-form";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import {
  PROJECT_STATUSES,
  type ProjectSheet,
} from "@/components/project/project-types";
import { ContentsPanel } from "@/components/reader/contents-panel";
import { cn } from "@/lib/utils";

/** A field written on the sheet: a dashed line, as a form to fill by hand. */
const LINE =
  "w-full min-w-0 border-foreground/30 border-b border-dashed bg-transparent py-1 text-sm outline-none focus-visible:border-foreground focus-visible:border-solid";

import { Action, Choice, FIELD, LABEL } from "./block-frame";

type Draft = Omit<ProjectSheet, "links"> & {
  links?: { label: string; url: string }[];
};

/**
 * A project's fact sheet, filled in on the paper under the title. Kept as typed: it is cleaned (empty fields and
 * unfinished links left out) when it is saved.
 */
export function ProjectSheetFields({
  control,
  readOnly,
  title,
}: {
  control: Control<DocumentFormValues>;
  readOnly?: boolean;
  /** The project's title, for the engraved plate. */
  title: string;
}) {
  const t = useTranslations("project");
  const te = useTranslations("project.editor");
  const { field } = useController({ control, name: "projectSheet" });
  const sheet = (field.value ?? {}) as Draft;
  const set = (patch: Partial<Draft>) => field.onChange({ ...sheet, ...patch });
  // Typed as a line, so a trailing comma survives until the next tool.
  const [tools, setTools] = useState(() => (sheet.tools ?? []).join(", "));
  const links = sheet.links ?? [];
  const text = (key: "role" | "client" | "year", max: number) => (
    <label className="block space-y-1">
      <span className={LABEL}>{t(`sheet.${key}`)}</span>
      <input
        value={sheet[key] ?? ""}
        maxLength={max}
        onChange={(e) => set({ [key]: e.target.value })}
        className={LINE}
      />
    </label>
  );

  return (
    <ContentsPanel
      title={t("sheet.title")}
      meta={te("sheetHint")}
      footer={title || t("label")}
      className="max-w-none"
    >
      <fieldset
        disabled={readOnly}
        aria-label={t("sheet.title")}
        className="space-y-4"
      >
        {text("role", 80)}
        {text("client", 80)}
        {text("year", 20)}
        <Choice
          label={t("sheet.status")}
          options={["none", ...PROJECT_STATUSES] as const}
          value={sheet.status ?? "none"}
          onChange={(status) =>
            set({ status: status === "none" ? undefined : status })
          }
          name={(o) => (o === "none" ? te("statusNone") : t(`status.${o}`))}
        />
        <label className="block space-y-1">
          <span className={LABEL}>{t("sheet.tools")}</span>
          <input
            value={tools}
            placeholder={te("toolsPlaceholder")}
            onChange={(e) => {
              setTools(e.target.value);
              set({
                tools: e.target.value
                  .split(",")
                  .map((tool) => tool.trim())
                  .filter(Boolean)
                  .slice(0, 12),
              });
            }}
            className={LINE}
          />
        </label>
        <div className="space-y-1.5">
          <span className={LABEL}>{t("sheet.links")}</span>
          {links.map((link, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: the rows are the list's positions
              key={i}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-1"
            >
              <input
                value={link.label}
                maxLength={60}
                placeholder={te("linkLabel")}
                aria-label={te("linkLabel")}
                onChange={(e) =>
                  set({
                    links: links.map((l, j) =>
                      j === i ? { ...l, label: e.target.value } : l,
                    ),
                  })
                }
                className={FIELD}
              />
              <input
                type="url"
                value={link.url}
                placeholder="https://…"
                aria-label={te("linkUrl")}
                onChange={(e) =>
                  set({
                    links: links.map((l, j) =>
                      j === i ? { ...l, url: e.target.value } : l,
                    ),
                  })
                }
                className={FIELD}
              />
              <button
                type="button"
                aria-label={te("linkRemove")}
                title={te("linkRemove")}
                onClick={() => set({ links: links.filter((_, j) => j !== i) })}
                className={cn(
                  "grid size-8 place-items-center border border-foreground/30 hover:bg-foreground/10",
                )}
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </div>
          ))}
          {links.length < 6 && (
            <Action
              label={te("linkAdd")}
              onClick={() => set({ links: [...links, { label: "", url: "" }] })}
            >
              + {te("linkAdd")}
            </Action>
          )}
        </div>
      </fieldset>
    </ContentsPanel>
  );
}
