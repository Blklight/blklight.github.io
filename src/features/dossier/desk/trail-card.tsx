"use client";

import "@/components/dossier/dossier.css";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DESK_PAPER } from "@/components/binding/desk-paper";
import { DossierCover } from "@/components/dossier/dossier-cover";
import { PANEL_W } from "@/components/dossier/geometry";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { TrailFields, TrailFull } from "../api";

const COVER_H = 760;
const COVER_SCALE = 0.5;

const LABEL = "font-mono text-[0.62rem] uppercase tracking-[0.2em] opacity-65";
const LINE =
  "w-full border-b border-dashed border-current/40 bg-transparent outline-none placeholder:opacity-65 hover:border-current focus-visible:border-solid focus-visible:border-current focus-visible:shadow-[0_1px_0_currentColor]";

/**
 * The folder's cover as it will stand on the shelf, and its record beside it:
 * the fields are written on the paper and show on the cover as they change.
 */
export function TrailCard({
  trail,
  categories,
  missing,
  onSave,
  onDelete,
}: {
  trail: TrailFull;
  categories: { id: string; name: string }[];
  /** What still keeps the trail from being published. */
  missing: string[];
  onSave: (fields: TrailFields) => void;
  onDelete: () => void;
}) {
  const t = useTranslations("trailDesk");
  const tr = useTranslations("trail");
  const [title, setTitle] = useState(trail.title);
  const [code, setCode] = useState(trail.code ?? "");
  const [description, setDescription] = useState(trail.description ?? "");

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-stretch lg:gap-10">
      <div
        aria-hidden
        inert
        className="relative shrink-0 self-center shadow-[0_18px_30px_-16px_rgb(0_0_0/0.55)]"
        style={{ width: PANEL_W * COVER_SCALE, height: COVER_H * COVER_SCALE }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: PANEL_W,
            height: COVER_H,
            transform: `scale(${COVER_SCALE})`,
          }}
        >
          <DossierCover
            cover={{
              code: code || "—",
              title: title.trim() || t("untitled"),
              statusLabel: t(
                trail.status === "published" ? "published" : "draft",
              ),
              subtitle: tr("subtitle", { count: trail.items.length }),
            }}
            readFlags={trail.items.map(() => false)}
            onOpen={() => {}}
          />
        </div>
      </div>

      <div
        className={cn(
          "background-texture flex min-w-0 flex-1 flex-col gap-6 border border-foreground/15 p-6 shadow-[0_10px_24px_-18px_rgb(0_0_0/0.5)] md:p-8",
          DESK_PAPER,
        )}
      >
        <label className="block">
          <span className={LABEL}>{t("title")}</span>
          <textarea
            rows={1}
            value={title}
            maxLength={200}
            aria-invalid={!title.trim()}
            placeholder={t("untitled")}
            onChange={(e) => {
              const next = e.target.value.replace(/\n/g, " ");
              setTitle(next);
              onSave({ title: next });
            }}
            className={cn(
              LINE,
              "field-sizing-content resize-none pb-1 font-sans text-3xl font-bold leading-tight tracking-tight md:text-4xl",
            )}
          />
        </label>
        <div className="grid gap-6 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <label className="block">
            <span className={LABEL}>{t("code")}</span>
            <input
              value={code}
              maxLength={20}
              onChange={(e) => {
                const next = e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9-]/g, "");
                setCode(next);
                onSave({ code: next || null });
              }}
              className={cn(LINE, "h-9 font-mono text-base uppercase")}
            />
          </label>
          <div>
            <span className={LABEL}>{t("category")}</span>
            <Select
              items={Object.fromEntries(categories.map((c) => [c.id, c.name]))}
              value={trail.category?.id ?? null}
              onValueChange={(id) =>
                onSave({ categoryId: (id as string) || null })
              }
            >
              <SelectTrigger
                aria-label={t("category")}
                className={cn(
                  LINE,
                  "h-9 rounded-none border-0 border-b px-0 text-base shadow-none dark:bg-transparent",
                )}
              >
                <SelectValue placeholder={t("categoryPlaceholder")} />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <label className="block">
          <span className={LABEL}>{t("description")}</span>
          <textarea
            rows={2}
            value={description}
            maxLength={500}
            placeholder={t("descriptionPlaceholder")}
            onChange={(e) => {
              setDescription(e.target.value);
              onSave({ description: e.target.value.trim() || null });
            }}
            className={cn(LINE, "field-sizing-content resize-none pb-1")}
          />
        </label>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-current/20 pt-4 text-sm">
          <div>
            {missing.length > 0 && (
              <>
                <p className={LABEL}>{t("missing")}</p>
                <ul className="mt-1">
                  {missing.map((m) => (
                    <li key={m}>— {m}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onDelete}
            className="font-mono text-xs uppercase tracking-widest underline underline-offset-4 opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current focus-visible:opacity-100"
          >
            {t("delete")}
          </button>
        </div>
      </div>
    </div>
  );
}
