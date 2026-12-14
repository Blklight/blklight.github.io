"use client";

import {
  Crosshair,
  RulerIcon,
  SquareIcon,
  TextIcon,
  ZoomIn,
} from "lucide-react";
import { type Messages, useTranslations } from "next-intl";
import type { MouseEvent, ReactNode } from "react";
import type { ImageTexture } from "@/components/image-filters/image-textures";
import {
  COVER_FILTERS,
  type CoverFilter,
} from "@/components/image-filters/presets";
import { cn } from "@/lib/utils";
import {
  COVER_ALT_MAX,
  COVER_ASPECTS,
  COVER_CREDIT_MAX,
  type CoverHoverBehavior,
  parsePosition,
} from "./cover-image";
import type { CoverImageSettings } from "./cover-image-editor";

export const POSITION_PRESETS: {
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

export const HEIGHT_PRESETS = [120, 200, 280, 380, 480, 600];
export const RADIUS_PRESETS = [0, 4, 8, 12, 16, 24, 999];

export const FILTER_OPTIONS: CoverFilter[] = [
  "none",
  "grayscale",
  "sepia",
  ...COVER_FILTERS,
];

export const HOVER_BEHAVIORS: CoverHoverBehavior[] = [
  "none",
  "apply",
  "remove",
];

/** One choice of texture; `both` stacks grain and veil. */
export const TEXTURE_CHOICES: {
  id: "none" | "grain" | "veil" | "both";
  textures: ImageTexture[];
}[] = [
  { id: "none", textures: [] },
  { id: "grain", textures: ["grain"] },
  { id: "veil", textures: ["veil"] },
  { id: "both", textures: ["grain", "veil"] },
];

export interface CoverPanelProps {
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

export function Field({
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

export const choice = (active: boolean) =>
  cn(
    "border rounded font-mono transition-colors disabled:pointer-events-none disabled:opacity-40",
    active
      ? "border-foreground bg-secondary text-foreground"
      : "border-border text-muted-foreground hover:border-muted-foreground",
  );

export function Slider({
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
