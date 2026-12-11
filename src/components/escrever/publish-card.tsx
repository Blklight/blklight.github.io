"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  CoverFramePanel,
  type CoverImageSettings,
  CoverLookPanel,
} from "@/components/document/cover-image-editor";
import { modelDuotone } from "@/components/feed/cards/card-look";
import type { ImageTexture } from "@/components/image-filters/image-textures";
import {
  type CoverFilter,
  filterUrl,
} from "@/components/image-filters/presets";
import type { PrintTexture } from "@/components/image-filters/print/ids";
import { normalizeCover } from "@/features/documents/document-read";
import {
  cardModelsFor,
  defaultCardType,
  type FeedCardType,
  feedCardType,
} from "@/features/documents/to-bento-item";
import { cn } from "@/lib/utils";
import type { DocumentCard } from "@/types/api.types";

export interface CardSettings {
  model?: FeedCardType;
  /** "model" keeps the model's own duotone. */
  filter?: CoverFilter | "model";
  position?: string;
  zoom?: number;
  textures?: ImageTexture[];
  /** "none" drops the cover's print on the card. */
  print?: PrintTexture | "none";
  printOverlay?: boolean;
}

const LOOK_KEYS = [
  "filter",
  "position",
  "zoom",
  "textures",
  "print",
  "printOverlay",
] as const;

export const hasOwnLook = (settings: CardSettings) =>
  LOOK_KEYS.some((key) => settings[key] !== undefined);

export const withCard = (
  doc: DocumentCard,
  settings: CardSettings,
): DocumentCard => ({
  ...doc,
  style: {
    typography: doc.style?.typography ?? "sans",
    paperStyle: doc.style?.paperStyle ?? null,
    paperTexture: doc.style?.paperTexture ?? null,
    coverSettings: doc.style?.coverSettings ?? null,
    cardSettings: { ...settings },
  },
});

const choice = (active: boolean) =>
  cn(
    "border text-left px-3 py-2 text-sm transition-colors cursor-pointer",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-foreground/20 hover:border-foreground/60",
  );

export function PublishCardSection({
  doc,
  settings,
  onChange,
}: {
  doc: DocumentCard;
  settings: CardSettings;
  onChange: (settings: CardSettings) => void;
}) {
  const t = useTranslations("publish");
  const fallback = defaultCardType(doc);
  const selected = feedCardType(withCard(doc, settings));
  const ownLook = hasOwnLook(settings);
  const look = normalizeCover({
    ...(doc.style?.coverSettings ?? {}),
    ...Object.fromEntries(
      Object.entries(settings).filter(([, v]) => v !== undefined),
    ),
  }) as CoverImageSettings;
  const duotone = modelDuotone(selected, doc);
  // What the card shows now: its own filter, else the cover's, else the model's duotone.
  if (settings.filter === undefined && look.filter === "none" && duotone)
    look.filter = "model" as CoverFilter;
  if (settings.filter === "model") look.filter = "model" as CoverFilter;
  const setLook = (next: CoverImageSettings) =>
    onChange({
      ...settings,
      filter: next.filter,
      position: next.position,
      zoom: next.zoom,
      textures: next.textures,
      print: next.print,
      printOverlay: next.printOverlay,
    });
  const panelProps = {
    coverImage: doc.coverImageUrl ?? "",
    settings: look,
    onSettingsChange: setLook,
    card: true,
    modelFilter: duotone && filterUrl(duotone),
    modelInk: duotone,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-2 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
          {t("cardModel")}
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {cardModelsFor(doc).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={selected === id}
              onClick={() => onChange({ ...settings, model: id })}
              className={choice(selected === id)}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-semibold">{t(`cardModels.${id}`)}</span>
                {selected === id && <Check aria-hidden className="size-4" />}
              </span>
              {id === fallback && (
                <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
                  {t("cardDefault")}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
          {t("cardLook")}
        </h3>
        {doc.coverImageUrl ? (
          <>
            <p className="mb-3 flex flex-wrap items-center gap-3 text-xs text-foreground/60">
              {ownLook ? t("lookOwnHint") : t("lookInheritHint")}
              {ownLook && (
                <button
                  type="button"
                  onClick={() => onChange({ model: settings.model })}
                  className="cursor-pointer underline underline-offset-4 hover:text-foreground"
                >
                  {t("lookReset")}
                </button>
              )}
            </p>
            <div className="flex flex-col divide-y divide-border border border-foreground/20">
              <CoverFramePanel {...panelProps} />
              <CoverLookPanel {...panelProps} />
            </div>
          </>
        ) : (
          <p className="text-xs text-foreground/50">{t("lookNoCover")}</p>
        )}
      </div>
    </div>
  );
}
