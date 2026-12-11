"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  type CoverFilter,
  coverFilterValue,
} from "@/components/image-filters/presets";
import { PrintLayer } from "@/components/image-filters/print";
import { PRINT_TEXTURES, printInk } from "@/components/image-filters/print/ids";
import { cn } from "@/lib/utils";
import { CoverImage, focal } from "./cover-image";
import type { CoverImageSettings } from "./cover-image-editor";

import {
  type CoverPanelProps,
  choice,
  FILTER_OPTIONS,
  Field,
  HOVER_BEHAVIORS,
  TEXTURE_CHOICES,
} from "./cover-panels";

// ── Right panel: look ──
export function CoverLookPanel({
  coverImage,
  settings,
  onSettingsChange,
  card,
  modelFilter,
  modelInk,
}: CoverPanelProps) {
  const t = useTranslations("coverEditor");
  const tFilter = useTranslations("imageFilters");
  const [tab, setTab] = useState<"filters" | "textures" | "print">("filters");
  const set = (patch: Partial<CoverImageSettings>) =>
    onSettingsChange({ ...settings, ...patch });
  const filterLabel = (id: CoverFilter) =>
    id === "none" || id === "grayscale" || id === "sepia"
      ? t(`filterNames.${id}`)
      : tFilter(id);
  const textureChoice =
    TEXTURE_CHOICES.find(
      (option) =>
        option.textures.length === (settings.textures?.length ?? 0) &&
        option.textures.every((x) => settings.textures?.includes(x)),
    )?.id ?? "none";
  const noFilter = settings.filter === "none";

  return (
    <div className="@container flex flex-col">
      <nav
        aria-label={t("lookTabs")}
        className="flex gap-1 border-b border-border p-3"
      >
        {(["filters", "textures", "print"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? "true" : undefined}
            onClick={() => setTab(id)}
            className={cn(
              "rounded-xs px-2 py-1 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground",
              tab === id
                ? "bg-foreground text-background"
                : "text-foreground/70 hover:bg-secondary hover:text-foreground",
            )}
          >
            {t(id)}
          </button>
        ))}
      </nav>

      {tab === "filters" ? (
        <div className="flex flex-col gap-5 p-4">
          {!card && (
            <Field label={t("hoverBehavior")}>
              <div className="flex gap-1">
                {HOVER_BEHAVIORS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    disabled={noFilter}
                    aria-pressed={settings.filterHoverBehavior === id}
                    onClick={() => set({ filterHoverBehavior: id })}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-0.5 px-2 py-2 text-[10px]",
                      choice(settings.filterHoverBehavior === id),
                    )}
                  >
                    <span className="uppercase tracking-wider">
                      {t(`hover.${id}.label`)}
                    </span>
                    <span className="text-[8px] opacity-60 normal-case tracking-normal">
                      {t(`hover.${id}.description`)}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-[9px] font-mono italic text-muted-foreground">
                {noFilter
                  ? t("hoverNeedsFilter")
                  : settings.filterHoverBehavior === "apply"
                    ? t("hoverApply", { filter: filterLabel(settings.filter) })
                    : settings.filterHoverBehavior === "remove"
                      ? t("hoverRemove", {
                          filter: filterLabel(settings.filter),
                        })
                      : t("hoverNone")}
              </p>
            </Field>
          )}

          <div className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
            {(modelFilter
              ? (["model", ...FILTER_OPTIONS] as CoverFilter[])
              : FILTER_OPTIONS
            ).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={settings.filter === id}
                onClick={() =>
                  set({
                    filter: id,
                    filterHoverBehavior:
                      id === "none" ? "none" : settings.filterHoverBehavior,
                  })
                }
                className={cn(
                  "relative aspect-[16/9] overflow-hidden border rounded transition-all",
                  settings.filter === id
                    ? "border-foreground ring-1 ring-foreground"
                    : "border-border hover:border-muted-foreground",
                )}
              >
                {/* biome-ignore lint/performance/noImgElement: arbitrary external URL (user cover/avatar or demo asset); next/image would need remotePatterns for every host */}
                <img
                  src={coverImage}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{
                    objectPosition: settings.position,
                    filter:
                      (id as string) === "model" && modelFilter
                        ? modelFilter
                        : coverFilterValue(id),
                  }}
                />
                <span className="absolute bottom-0 inset-x-0 bg-background/80 text-[9px] font-mono uppercase tracking-wider py-0.5 text-center">
                  {(id as string) === "model"
                    ? t("modelFilter")
                    : filterLabel(id)}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : tab === "print" ? (
        <PrintChoices
          coverImage={coverImage}
          settings={settings}
          set={set}
          imageFilter={
            (settings.filter as string) === "model"
              ? modelFilter
              : coverFilterValue(settings.filter)
          }
          ink={printInk(
            (settings.filter as string) === "model"
              ? modelInk
              : settings.filter,
          )}
        />
      ) : (
        <div className="grid grid-cols-2 gap-2 p-4">
          {TEXTURE_CHOICES.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={textureChoice === option.id}
              onClick={() => set({ textures: option.textures })}
              className={cn(
                "relative aspect-[16/9] overflow-hidden border rounded transition-all",
                textureChoice === option.id
                  ? "border-foreground ring-1 ring-foreground"
                  : "border-border hover:border-muted-foreground",
              )}
            >
              <CoverImage
                src={coverImage}
                cover={{
                  ...settings,
                  filterHoverBehavior: "none",
                  zoom: 1,
                  aspect: "16/9",
                  borderRadius: 0,
                  alt: undefined,
                  credit: undefined,
                  textures: option.textures,
                }}
              />
              <span className="absolute bottom-0 inset-x-0 bg-background/80 text-[9px] font-mono uppercase tracking-wider py-0.5 text-center">
                {t(`textureNames.${option.id}`)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PrintChoices({
  coverImage,
  settings,
  set,
  imageFilter,
  ink,
}: {
  coverImage: string;
  settings: CoverImageSettings;
  set: (patch: Partial<CoverImageSettings>) => void;
  imageFilter?: string;
  ink: ReturnType<typeof printInk>;
}) {
  const t = useTranslations("coverEditor");
  const current = settings.print ?? "none";
  const overlay = settings.printOverlay !== false;
  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-1">
        {([true, false] as const).map((on) => (
          <button
            key={String(on)}
            type="button"
            disabled={current === "none"}
            aria-pressed={overlay === on}
            onClick={() => set({ printOverlay: on })}
            className={cn(
              "flex-1 px-2 py-2 text-[10px] uppercase tracking-wider",
              choice(overlay === on),
            )}
          >
            {t(`printOverlay.${on ? "on" : "off"}`)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
        {(["none", ...PRINT_TEXTURES] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={current === id}
            onClick={() => set({ print: id })}
            className={cn(
              "relative aspect-[16/9] overflow-hidden border rounded transition-all",
              current === id
                ? "border-foreground ring-1 ring-foreground"
                : "border-border hover:border-muted-foreground",
            )}
          >
            {/* biome-ignore lint/performance/noImgElement: arbitrary external URL (user cover) */}
            <img
              src={coverImage}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: settings.position, filter: imageFilter }}
            />
            {id !== "none" && (
              <PrintLayer
                src={coverImage}
                texture={id}
                overlay={overlay}
                {...ink}
                {...focal(settings.position)}
              />
            )}
            <span className="absolute bottom-0 inset-x-0 bg-background/80 text-[9px] font-mono uppercase tracking-wider py-0.5 text-center">
              {t(`printNames.${id}`)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
