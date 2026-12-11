"use client";

import {
  Crosshair,
  ImageIcon,
  RulerIcon,
  Settings2,
  SquareIcon,
  TextIcon,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type Messages, useTranslations } from "next-intl";
import { type MouseEvent, type ReactNode, useState } from "react";
import type { ImageTexture } from "@/components/image-filters/image-textures";
import {
  COVER_FILTERS,
  type CoverFilter,
  coverFilterValue,
} from "@/components/image-filters/presets";
import { PrintLayer } from "@/components/image-filters/print";
import {
  PRINT_TEXTURES,
  type PrintTexture,
  printInk,
} from "@/components/image-filters/print/ids";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  COVER_ALT_MAX,
  COVER_ASPECTS,
  COVER_CREDIT_MAX,
  type CoverAspect,
  type CoverHoverBehavior,
  CoverImage,
  focal,
  parsePosition,
} from "./cover-image";
import type { PaperColors } from "./types";

// ── Cover image settings ──
export interface CoverImageSettings {
  position: string;
  borderRadius: number;
  height: number; // px — min 120, max 600
  filter: CoverFilter;
  filterHoverBehavior: CoverHoverBehavior;
  textures?: ImageTexture[];
  print?: PrintTexture | "none";
  /** Print over the (filtered) image; false prints the whole image in ink. */
  printOverlay?: boolean;
  zoom?: number;
  aspect?: CoverAspect | null;
  alt?: string;
  credit?: string;
}

export type { CoverFilter };

export const DEFAULT_COVER_SETTINGS: CoverImageSettings = {
  position: "center",
  borderRadius: 0,
  height: 280,
  filter: "none",
  filterHoverBehavior: "none",
};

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

const HEIGHT_PRESETS = [120, 200, 280, 380, 480, 600];
const RADIUS_PRESETS = [0, 4, 8, 12, 16, 24, 999];

const FILTER_OPTIONS: CoverFilter[] = [
  "none",
  "grayscale",
  "sepia",
  ...COVER_FILTERS,
];

const HOVER_BEHAVIORS: CoverHoverBehavior[] = ["none", "apply", "remove"];

/** One choice of texture; `both` stacks grain and veil. */
const TEXTURE_CHOICES: {
  id: "none" | "grain" | "veil" | "both";
  textures: ImageTexture[];
}[] = [
  { id: "none", textures: [] },
  { id: "grain", textures: ["grain"] },
  { id: "veil", textures: ["veil"] },
  { id: "both", textures: ["grain", "veil"] },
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
      <CoverImage
        src={coverImage}
        cover={settings}
        fallbackAlt={t("coverAlt")}
        className={cn(
          "border transition-colors duration-300",
          editing && "outline-2 outline-offset-4 outline-solid outline-current",
        )}
        style={{ borderColor: paperColors?.border || undefined }}
      />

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
  /** Feed card mode: only what a card uses (focal point, zoom, filter, textures). */
  card?: boolean;
  /** Card mode: the model's own duotone (CSS filter), offered as the "model default" choice. */
  modelFilter?: string;
  /** Card mode: that duotone's preset id, which inks a print. */
  modelInk?: string;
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
    "border rounded font-mono transition-colors disabled:pointer-events-none disabled:opacity-40",
    active
      ? "border-foreground bg-secondary text-foreground"
      : "border-border text-muted-foreground hover:border-muted-foreground",
  );

function Slider({
  label,
  min,
  max,
  step,
  value,
  unit,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-foreground h-1"
      />
      <span className="text-[10px] font-mono w-12 text-right text-muted-foreground">
        {value}
        {unit}
      </span>
    </div>
  );
}

const inputClass =
  "w-full rounded border border-border bg-background px-2 py-1.5 text-xs outline-none focus-visible:border-foreground";

// ── Left panel: framing ──
export function CoverFramePanel({
  coverImage,
  settings,
  onSettingsChange,
  card,
}: CoverPanelProps) {
  const t = useTranslations("coverEditor");
  const set = (patch: Partial<CoverImageSettings>) =>
    onSettingsChange({ ...settings, ...patch });
  const focal = parsePosition(settings.position);
  const zoom = settings.zoom ?? 1;

  const pickFocal = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    const clamp = (n: number) => Math.min(100, Math.max(0, n));
    set({ position: `${clamp(x)}% ${clamp(y)}%` });
  };

  return (
    <div className="flex flex-col gap-5 p-4">
      <Field icon={<Crosshair />} label={t("focalPoint")}>
        <button
          type="button"
          onClick={pickFocal}
          aria-label={t("focalHint")}
          title={t("focalHint")}
          className={cn(
            "relative block w-full cursor-crosshair overflow-hidden rounded border border-border",
            card && "max-w-sm",
          )}
        >
          {/* biome-ignore lint/performance/noImgElement: arbitrary external URL (user cover) */}
          <img src={coverImage} alt="" className="block h-auto w-full" />
          <span
            aria-hidden
            className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_black] transition-[left,top] duration-200"
            style={{ left: `${focal.x}%`, top: `${focal.y}%` }}
          />
        </button>
        <p className="text-[9px] font-mono italic text-muted-foreground">
          {t("focalHint")}
        </p>
        <div className="grid grid-cols-3 gap-1">
          {POSITION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.position === p.value}
              onClick={() => set({ position: p.value })}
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

      <Field icon={<ZoomIn />} label={t("zoom")}>
        <Slider
          label={t("zoom")}
          min={1}
          max={3}
          step={0.05}
          value={Math.round(zoom * 100) / 100}
          unit="×"
          onChange={(value) => set({ zoom: value })}
        />
      </Field>

      {!card && (
        <>
          <Field icon={<RulerIcon />} label={t("height")}>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                aria-pressed={!settings.aspect}
                onClick={() => set({ aspect: null })}
                className={cn(
                  "px-2 py-1.5 text-[10px]",
                  choice(!settings.aspect),
                )}
              >
                {t("aspectFixed")}
              </button>
              {COVER_ASPECTS.map((aspect) => (
                <button
                  key={aspect}
                  type="button"
                  aria-pressed={settings.aspect === aspect}
                  onClick={() => set({ aspect })}
                  className={cn(
                    "flex-1 px-1 py-1.5 text-[10px]",
                    choice(settings.aspect === aspect),
                  )}
                >
                  {aspect.replace("/", ":")}
                </button>
              ))}
            </div>
            {!settings.aspect && (
              <>
                <div className="flex gap-1">
                  {HEIGHT_PRESETS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={settings.height === value}
                      onClick={() => set({ height: value })}
                      className={cn(
                        "flex-1 px-1 py-1.5 text-[10px]",
                        choice(settings.height === value),
                      )}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <Slider
                  label={t("height")}
                  min={120}
                  max={600}
                  step={4}
                  value={settings.height}
                  unit="px"
                  onChange={(value) => set({ height: value })}
                />
              </>
            )}
          </Field>

          <Field icon={<SquareIcon />} label={t("radius")}>
            <div className="flex gap-1">
              {RADIUS_PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={settings.borderRadius === value}
                  onClick={() => set({ borderRadius: value })}
                  className={cn(
                    "flex-1 px-1 py-1.5 text-[10px]",
                    choice(settings.borderRadius === value),
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
            <Slider
              label={t("radius")}
              min={0}
              max={48}
              step={1}
              value={settings.borderRadius > 48 ? 48 : settings.borderRadius}
              unit="px"
              onChange={(value) => set({ borderRadius: value })}
            />
          </Field>

          <Field icon={<TextIcon />} label={t("description")}>
            <label className="flex flex-col gap-1 text-[10px] font-mono text-muted-foreground">
              {t("altLabel")}
              <input
                type="text"
                maxLength={COVER_ALT_MAX}
                value={settings.alt ?? ""}
                placeholder={t("altPlaceholder")}
                onChange={(e) => set({ alt: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-mono text-muted-foreground">
              {t("creditLabel")}
              <input
                type="text"
                maxLength={COVER_CREDIT_MAX}
                value={settings.credit ?? ""}
                placeholder={t("creditPlaceholder")}
                onChange={(e) => set({ credit: e.target.value })}
                className={inputClass}
              />
            </label>
          </Field>
        </>
      )}
    </div>
  );
}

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
  const noFilter =
    settings.filter === "none" && (settings.print ?? "none") === "none";
  const print = settings.print ?? "none";
  const effectLabel = [
    settings.filter !== "none" && filterLabel(settings.filter),
    print !== "none" && t(`printNames.${print}`),
  ]
    .filter(Boolean)
    .join(" + ");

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
                    ? t("hoverApply", { filter: effectLabel })
                    : settings.filterHoverBehavior === "remove"
                      ? t("hoverRemove", {
                          filter: effectLabel,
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
