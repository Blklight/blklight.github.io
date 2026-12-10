"use client";

import {
  ImageIcon,
  Move,
  RulerIcon,
  Settings2,
  Sparkles,
  SquareIcon,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type Messages, useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import {
  IMAGE_TEXTURES,
  type ImageTexture,
  ImageTextures,
} from "@/components/image-filters/image-textures";
import {
  COVER_FILTERS,
  type CoverFilter,
  coverFilterValue,
} from "@/components/image-filters/presets";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PaperColors } from "./types";

// ── Cover image settings ──
export interface CoverImageSettings {
  position: string;
  borderRadius: number;
  height: number; // px — min 120, max 600
  filter: CoverFilter;
  filterHoverBehavior: "none" | "apply" | "remove";
  textures?: ImageTexture[];
}

export type { CoverFilter };

export const DEFAULT_COVER_SETTINGS: CoverImageSettings = {
  position: "center",
  borderRadius: 0,
  height: 280,
  filter: "none",
  filterHoverBehavior: "none",
};

// ── Position presets ──
const POSITION_PRESETS: {
  id: keyof Messages["coverEditor"]["positions"];
  value: string;
}[] = [
  { id: "top-left", value: "top left" },
  { id: "top", value: "top center" },
  { id: "top-right", value: "top right" },
  { id: "left", value: "center left" },
  { id: "center", value: "center" },
  { id: "right", value: "center right" },
  { id: "bottom-left", value: "bottom left" },
  { id: "bottom", value: "bottom center" },
  { id: "bottom-right", value: "bottom right" },
];

// ── Height presets ──
const HEIGHT_PRESETS: { id: string; label: string; value: number }[] = [
  { id: "xs", label: "120", value: 120 },
  { id: "sm", label: "200", value: 200 },
  { id: "md", label: "280", value: 280 },
  { id: "lg", label: "380", value: 380 },
  { id: "xl", label: "480", value: 480 },
  { id: "full", label: "600", value: 600 },
];

// ── Radius presets ──
const RADIUS_PRESETS: { id: string; label: string; value: number }[] = [
  { id: "none", label: "0", value: 0 },
  { id: "sm", label: "4", value: 4 },
  { id: "md", label: "8", value: 8 },
  { id: "lg", label: "12", value: 12 },
  { id: "xl", label: "16", value: 16 },
  { id: "2xl", label: "24", value: 24 },
  { id: "full", label: "999", value: 999 },
];

// ── Filter presets ──
const FILTER_OPTIONS: CoverFilter[] = [
  "none",
  "grayscale",
  "sepia",
  ...COVER_FILTERS,
];

// ── Hover behavior ──
const HOVER_BEHAVIORS: {
  id: CoverImageSettings["filterHoverBehavior"];
  label: string;
  description: string;
}[] = [
  { id: "none", label: "Estatico", description: "Filtro fixo" },
  { id: "apply", label: "Aplicar", description: "Ativa no hover" },
  { id: "remove", label: "Remover", description: "Remove no hover" },
];

// ── Cover on the paper ──
export function CoverImageEditor({
  coverImage,
  onCoverChange,
  onCoverRemove,
  onEdit,
  editing = false,
  settings,
  paperColors,
}: {
  coverImage: string | null;
  onCoverChange: () => void;
  onCoverRemove: () => void;
  /** Opens the cover panels; the gear button is hidden without it. */
  onEdit?: () => void;
  /** The cover panels are open: keep the outline and the buttons visible. */
  editing?: boolean;
  settings: CoverImageSettings;
  paperColors: PaperColors | null;
}) {
  const t = useTranslations("coverEditor");
  const [isHovering, setIsHovering] = useState(false);
  const [isHoveringImage, setIsHoveringImage] = useState(false);

  const computedFilter = (() => {
    if (settings.filter === "none") return "none";
    const filterValue = coverFilterValue(settings.filter);
    if (settings.filterHoverBehavior === "apply") {
      return isHoveringImage ? filterValue : "none";
    }
    if (settings.filterHoverBehavior === "remove") {
      return isHoveringImage ? "none" : filterValue;
    }
    return filterValue;
  })();

  if (!coverImage) {
    return (
      <button
        type="button"
        onClick={onCoverChange}
        className="w-full h-24 border-2 border-dashed transition-colors flex items-center justify-center gap-3 group hover:border-muted-foreground"
        style={{
          borderColor: paperColors?.border || undefined,
          color: paperColors?.muted || undefined,
        }}
      >
        <div className="w-8 h-8 border border-current flex items-center justify-center rounded">
          <ImageIcon className="w-4 h-4" />
        </div>
        <span className="font-mono text-xs uppercase tracking-wider">
          {t("addCover")}
        </span>
      </button>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div
        className={cn(
          "relative overflow-hidden border transition-colors duration-300",
          editing && "outline-2 outline-offset-4 outline-solid outline-current",
        )}
        style={{
          borderColor: paperColors?.border || undefined,
          borderRadius: settings.borderRadius,
          height: settings.height,
        }}
        onMouseEnter={() => setIsHoveringImage(true)}
        onMouseLeave={() => setIsHoveringImage(false)}
      >
        {/* biome-ignore lint/performance/noImgElement: arbitrary external URL (user cover/avatar or demo asset); next/image would need remotePatterns for every host */}
        <img
          src={coverImage}
          alt={t("coverAlt")}
          className="w-full h-full object-cover"
          style={{
            objectPosition: settings.position,
            filter: computedFilter,
            transition: "filter 0.5s ease, object-position 0.3s ease",
          }}
        />
        <ImageTextures textures={settings.textures} />
      </div>

      <AnimatePresence>
        {(isHovering || editing) && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-2 right-2 flex items-center gap-1.5 z-10"
          >
            <Button
              variant="outline"
              size="icon"
              onClick={onCoverChange}
              className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm"
              title={t("swap")}
            >
              <Upload className="w-3.5 h-3.5" />
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="icon"
                onClick={onEdit}
                aria-pressed={editing}
                className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm"
                title={t("edit")}
              >
                <Settings2 className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={onCoverRemove}
              className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm text-destructive hover:text-destructive"
              title={t("remove")}
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CoverPanelProps {
  coverImage: string;
  settings: CoverImageSettings;
  onSettingsChange: (settings: CoverImageSettings) => void;
}

function Field({
  icon,
  label,
  children,
}: {
  icon?: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-muted-foreground [&_svg]:size-3.5">
        {icon}
        <span className="text-[10px] font-mono uppercase tracking-wider">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

const choice = (active: boolean) =>
  cn(
    "border rounded font-mono transition-colors",
    active
      ? "border-foreground bg-secondary text-foreground"
      : "border-border text-muted-foreground hover:border-muted-foreground",
  );

// ── Left panel: framing ──
export function CoverFramePanel({
  settings,
  onSettingsChange,
}: CoverPanelProps) {
  const t = useTranslations("coverEditor");
  return (
    <div className="flex flex-col gap-5 p-4">
      <Field icon={<Move />} label={t("position")}>
        <div className="grid grid-cols-3 gap-1">
          {POSITION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.position === p.value}
              onClick={() =>
                onSettingsChange({ ...settings, position: p.value })
              }
              className={cn(
                "px-2 py-1.5 text-[10px] uppercase tracking-wider",
                choice(settings.position === p.value),
              )}
            >
              {t(`positions.${p.id}`)}
            </button>
          ))}
        </div>
      </Field>

      <Field icon={<RulerIcon />} label={t("height")}>
        <div className="flex gap-1">
          {HEIGHT_PRESETS.map((h) => (
            <button
              key={h.id}
              type="button"
              aria-pressed={settings.height === h.value}
              onClick={() => onSettingsChange({ ...settings, height: h.value })}
              className={cn(
                "flex-1 px-1 py-1.5 text-[10px]",
                choice(settings.height === h.value),
              )}
            >
              {h.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={120}
            max={600}
            step={4}
            aria-label={t("height")}
            value={settings.height}
            onChange={(e) =>
              onSettingsChange({ ...settings, height: Number(e.target.value) })
            }
            className="flex-1 accent-foreground h-1"
          />
          <span className="text-[10px] font-mono w-12 text-right text-muted-foreground">
            {settings.height}px
          </span>
        </div>
      </Field>

      <Field icon={<SquareIcon />} label={t("radius")}>
        <div className="flex gap-1">
          {RADIUS_PRESETS.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={settings.borderRadius === r.value}
              onClick={() =>
                onSettingsChange({ ...settings, borderRadius: r.value })
              }
              className={cn(
                "flex-1 px-1 py-1.5 text-[10px]",
                choice(settings.borderRadius === r.value),
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={48}
            step={1}
            aria-label={t("radius")}
            value={settings.borderRadius > 48 ? 48 : settings.borderRadius}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                borderRadius: Number(e.target.value),
              })
            }
            className="flex-1 accent-foreground h-1"
          />
          <span className="text-[10px] font-mono w-12 text-right text-muted-foreground">
            {settings.borderRadius}px
          </span>
        </div>
      </Field>
    </div>
  );
}

// ── Right panel: look (filters; textures later) ──
export function CoverLookPanel({
  coverImage,
  settings,
  onSettingsChange,
}: CoverPanelProps) {
  const t = useTranslations("coverEditor");
  const tFilter = useTranslations("imageFilters");
  const filterLabel = (id: CoverFilter) =>
    id === "none" || id === "grayscale" || id === "sepia"
      ? t(`filterNames.${id}`)
      : tFilter(id);

  return (
    <div className="@container flex flex-col gap-5 p-4">
      {settings.filter !== "none" && (
        <Field label={t("hoverBehavior")}>
          <div className="flex gap-1">
            {HOVER_BEHAVIORS.map((h) => (
              <button
                key={h.id}
                type="button"
                aria-pressed={settings.filterHoverBehavior === h.id}
                onClick={() =>
                  onSettingsChange({ ...settings, filterHoverBehavior: h.id })
                }
                className={cn(
                  "flex-1 flex flex-col items-center gap-0.5 px-2 py-2 text-[10px]",
                  choice(settings.filterHoverBehavior === h.id),
                )}
              >
                <span className="uppercase tracking-wider">
                  {t(`hover.${h.id}.label`)}
                </span>
                <span className="text-[8px] opacity-60 normal-case tracking-normal">
                  {t(`hover.${h.id}.description`)}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[9px] font-mono italic text-muted-foreground">
            {settings.filterHoverBehavior === "apply"
              ? t("hoverApply", { filter: filterLabel(settings.filter) })
              : settings.filterHoverBehavior === "remove"
                ? t("hoverRemove", { filter: filterLabel(settings.filter) })
                : t("hoverNone")}
          </p>
        </Field>
      )}

      <Field label={t("textures")}>
        <div className="flex gap-1">
          {IMAGE_TEXTURES.map((texture) => {
            const on = settings.textures?.includes(texture) ?? false;
            return (
              <button
                key={texture}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  onSettingsChange({
                    ...settings,
                    textures: on
                      ? (settings.textures ?? []).filter((x) => x !== texture)
                      : [...(settings.textures ?? []), texture],
                  })
                }
                className={cn(
                  "flex-1 px-2 py-1.5 text-[10px] uppercase tracking-wider",
                  choice(on),
                )}
              >
                {t(`textureNames.${texture}`)}
              </button>
            );
          })}
        </div>
      </Field>

      <Field icon={<Sparkles />} label={t("filters")}>
        <div className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
          {FILTER_OPTIONS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={settings.filter === id}
              onClick={() =>
                onSettingsChange({
                  ...settings,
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
                  filter: coverFilterValue(id),
                }}
              />
              <span className="absolute bottom-0 inset-x-0 bg-background/80 text-[9px] font-mono uppercase tracking-wider py-0.5 text-center">
                {filterLabel(id)}
              </span>
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}
