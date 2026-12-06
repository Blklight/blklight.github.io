"use client";

import { Shuffle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { CoverPart } from "@/components/binding/cover/cover-part";
import {
  COVER_H,
  COVER_W,
  normalizeCoverStyle,
} from "@/components/binding/cover/style";
import { cn } from "@/lib/utils";
import type { CoverStyle } from "@/types/api.types";

type Choice<K extends keyof CoverStyle> = NonNullable<CoverStyle[K]>;

const MODELS: Choice<"model">[] = ["typographic", "frame", "band", "pattern"];
const FACES: Choice<"face">[] = ["serif", "sans", "mono"];
const LOGOS: Choice<"logo">[] = ["none", "center", "corner"];
const TEXTURES: Choice<"textures">[number][] = ["grain", "veil"];
const ORNAMENTS: Choice<"ornament">[] = ["fleuron", "diamond", "star", "none"];
const DIRECTIONS: Choice<"bandDirection">[] = ["horizontal", "diagonal"];
const PATTERNS: Choice<"pattern">[] = ["circles", "grid", "stripes"];
const SHADES: Choice<"shade">[] = ["none", "soft", "strong"];
const FILTERS: Choice<"filter">[] = ["none", "grayscale", "sepia"];
const LAYOUTS: Choice<"layout">[] = ["top", "center", "bottom"];
const FOCUS: Choice<"focus">[] = [
  "top-left",
  "top",
  "top-right",
  "left",
  "center",
  "right",
  "bottom-left",
  "bottom",
  "bottom-right",
];
/** A few colours to start from; any colour is a click on the picker away. */
const SWATCHES = [
  "#1b2a4a",
  "#4a2522",
  "#1f3a2a",
  "#c2902f",
  "#ede8dc",
  "#111111",
  "#c9a44c",
  "#d1462f",
];

/** Defaults a model opens with, so each looks like itself at first. */
const MODEL_START: Record<Choice<"model">, Partial<CoverStyle>> = {
  typographic: { background: "#ede8dc", accent: "#d1462f" },
  frame: { background: "#1b2a4a", accent: "#c9a44c" },
  band: {
    background: "#ede8dc",
    accent: "#4a2522",
    bandDirection: "horizontal",
    bandAt: 45,
  },
  pattern: { background: "#ede8dc", accent: "#4a2522", pattern: "circles" },
};

const chip =
  "border border-foreground/25 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.15em] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

/**
 * How the cover is drawn: a model, a plain colour, or (tucked away) an image.
 * Each choice hands the whole next style to `onChange`.
 */
export function CoverControls({
  style,
  title,
  hasImage,
  onChange,
  onPickImage,
  onRemoveImage,
}: {
  style: CoverStyle;
  title: string;
  hasImage: boolean;
  onChange: (style: CoverStyle) => void;
  onPickImage: () => void;
  onRemoveImage?: () => void;
}) {
  const t = useTranslations("bookDesk.cover");
  const set = (patch: Partial<CoverStyle>) => onChange({ ...style, ...patch });
  const mode = style.mode;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {(["model", "plain"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            className={chip}
            onClick={() =>
              m === "model"
                ? onChange({
                    ...style,
                    mode: "model",
                    model: style.model ?? "frame",
                  })
                : onChange({ ...style, mode: "plain" })
            }
          >
            {t(`modes.${m}`)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={mode === "image"}
          onClick={() => (hasImage ? set({ mode: "image" }) : onPickImage())}
          className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
        >
          {t("modes.image")}
        </button>
        {hasImage && mode !== "image" && onRemoveImage && (
          <button
            type="button"
            onClick={onRemoveImage}
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
          >
            {t("image.remove")}
          </button>
        )}
      </div>

      <div className="grid items-start gap-x-10 gap-y-5 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5">
          {mode === "model" && (
            <div className="flex flex-wrap gap-3">
              {MODELS.map((model) => (
                <button
                  key={model}
                  type="button"
                  aria-pressed={style.model === model}
                  onClick={() =>
                    style.model !== model &&
                    onChange({
                      ...style,
                      ...MODEL_START[model],
                      mode: "model",
                      model,
                    })
                  }
                  className="group flex flex-col items-center gap-1.5 focus-visible:outline-none"
                >
                  <span
                    className="relative block overflow-hidden outline-offset-2 group-aria-pressed:outline-2 group-aria-pressed:outline-solid group-aria-pressed:outline-foreground group-focus-visible:outline-2 group-focus-visible:outline-dashed group-focus-visible:outline-foreground"
                    style={{ width: COVER_W * 0.1, height: COVER_H * 0.1 }}
                  >
                    <span
                      aria-hidden
                      className="absolute top-0 left-0 origin-top-left"
                      style={{ transform: "scale(0.1)" }}
                    >
                      <CoverPart
                        part="front"
                        data={{ title, author: "" }}
                        style={normalizeCoverStyle(
                          {
                            ...MODEL_START[model],
                            mode: "model",
                            model,
                            face: style.face,
                          },
                          false,
                        )}
                      />
                    </span>
                  </span>
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.15em]">
                    {t(`models.${model}`)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {mode === "model" && style.model === "typographic" && (
            <Row label={t("uppercase")}>
              <Toggle
                on={!!style.uppercase}
                onClick={() => set({ uppercase: !style.uppercase })}
                label={t("uppercase")}
              />
            </Row>
          )}
          {mode === "model" && style.model === "frame" && (
            <Row label={t("ornament")}>
              {ORNAMENTS.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={chip}
                  aria-pressed={(style.ornament ?? "fleuron") === o}
                  onClick={() => set({ ornament: o })}
                >
                  {t(`ornaments.${o}`)}
                </button>
              ))}
            </Row>
          )}
          {mode === "model" && style.model === "band" && (
            <>
              <Row label={t("direction")}>
                {DIRECTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={chip}
                    aria-pressed={(style.bandDirection ?? "horizontal") === d}
                    onClick={() => set({ bandDirection: d })}
                  >
                    {t(`directions.${d}`)}
                  </button>
                ))}
              </Row>
              <Row label={t("position")}>
                <input
                  type="range"
                  min={10}
                  max={90}
                  step={5}
                  value={style.bandAt ?? 45}
                  aria-label={t("position")}
                  onChange={(e) => set({ bandAt: Number(e.target.value) })}
                  className="w-48 accent-foreground"
                />
              </Row>
            </>
          )}
          {mode === "model" && style.model === "pattern" && (
            <Row label={t("pattern")}>
              {PATTERNS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={chip}
                  aria-pressed={(style.pattern ?? "circles") === p}
                  onClick={() => set({ pattern: p })}
                >
                  {t(`patterns.${p}`)}
                </button>
              ))}
              <button
                type="button"
                className={cn(chip, "inline-flex items-center gap-1.5")}
                onClick={() =>
                  set({ seed: Math.floor(Math.random() * 2 ** 31) })
                }
              >
                <Shuffle className="size-3.5" aria-hidden />
                {t("reroll")}
              </button>
            </Row>
          )}

          {mode === "image" && hasImage && (
            <>
              <Row label={t("image.label")}>
                <button type="button" className={chip} onClick={onPickImage}>
                  {t("image.change")}
                </button>
                {onRemoveImage && (
                  <button
                    type="button"
                    className={chip}
                    onClick={onRemoveImage}
                  >
                    {t("image.remove")}
                  </button>
                )}
                <Toggle
                  on={!!style.wrap}
                  onClick={() => set({ wrap: !style.wrap })}
                  label={t("image.wrap")}
                />
              </Row>
              <Row label={t("image.focus")}>
                <div className="grid w-20 grid-cols-3 gap-1">
                  {FOCUS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-label={t(`image.focusAt.${f}`)}
                      aria-pressed={(style.focus ?? "center") === f}
                      onClick={() => set({ focus: f })}
                      className="aspect-square border border-foreground/30 aria-pressed:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                    />
                  ))}
                </div>
              </Row>
              <Row label={t("image.layout")}>
                {LAYOUTS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={chip}
                    aria-pressed={(style.layout ?? "bottom") === l}
                    onClick={() => set({ layout: l })}
                  >
                    {t(`image.layouts.${l}`)}
                  </button>
                ))}
              </Row>
              <Row label={t("image.shade")}>
                {SHADES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={chip}
                    aria-pressed={(style.shade ?? "strong") === v}
                    onClick={() => set({ shade: v })}
                  >
                    {t(`image.shades.${v}`)}
                  </button>
                ))}
              </Row>
              <Row label={t("image.filter")}>
                {FILTERS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={chip}
                    aria-pressed={(style.filter ?? "none") === v}
                    onClick={() => set({ filter: v })}
                  >
                    {t(`image.filters.${v}`)}
                  </button>
                ))}
              </Row>
            </>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          {mode !== "image" && (
            <>
              <ColourRow
                label={t("background")}
                value={style.background}
                onPick={(c) => set({ background: c })}
                swatch={(c) => t("swatch", { colour: c })}
              />
              {mode === "model" && (
                <ColourRow
                  label={t("accent")}
                  value={style.accent}
                  onPick={(c) => set({ accent: c })}
                  swatch={(c) => t("swatch", { colour: c })}
                />
              )}
            </>
          )}

          <Row label={t("face")}>
            {FACES.map((f) => (
              <button
                key={f}
                type="button"
                className={chip}
                aria-pressed={(style.face ?? "serif") === f}
                onClick={() => set({ face: f })}
              >
                {t(`faces.${f}`)}
              </button>
            ))}
          </Row>
          <Row label={t("logo")}>
            {LOGOS.map((l) => (
              <button
                key={l}
                type="button"
                className={chip}
                aria-pressed={(style.logo ?? "none") === l}
                onClick={() => set({ logo: l })}
              >
                {t(`logos.${l}`)}
              </button>
            ))}
          </Row>
          <Row label={t("textures")}>
            {TEXTURES.map((x) => {
              const on = style.textures?.includes(x) ?? false;
              return (
                <button
                  key={x}
                  type="button"
                  className={chip}
                  aria-pressed={on}
                  onClick={() =>
                    set({
                      textures: on
                        ? (style.textures ?? []).filter((y) => y !== x)
                        : [...(style.textures ?? []), x],
                    })
                  }
                >
                  {t(`textureNames.${x}`)}
                </button>
              );
            })}
          </Row>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="mb-2 w-full font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

function Toggle({
  on,
  onClick,
  label,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button type="button" className={chip} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );
}

function ColourRow({
  label,
  value,
  onPick,
  swatch,
}: {
  label: string;
  value?: string;
  onPick: (colour: string) => void;
  swatch: (colour: string) => string;
}) {
  return (
    <Row label={label}>
      {SWATCHES.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={swatch(c)}
          aria-pressed={value?.toLowerCase() === c}
          onClick={() => onPick(c)}
          className="size-8 border border-foreground/30 outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-solid aria-pressed:outline-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
          style={{ backgroundColor: c }}
        />
      ))}
      <input
        type="color"
        aria-label={label}
        value={value ?? "#1b2a4a"}
        onChange={(e) => onPick(e.target.value)}
        className="size-8 cursor-pointer border border-foreground/30 bg-transparent p-0"
      />
    </Row>
  );
}
