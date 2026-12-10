"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { BentoSize } from "@/components/bento/bento-layout";
import {
  CoverFramePanel,
  type CoverImageSettings,
  CoverLookPanel,
} from "@/components/document/cover-image-editor";
import { FEED_CARDS } from "@/components/feed/cards/feed-card-registry";
import type { ImageTexture } from "@/components/image-filters/image-textures";
import type { CoverFilter } from "@/components/image-filters/presets";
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
  filter?: CoverFilter;
  position?: string;
  zoom?: number;
  textures?: ImageTexture[];
}

const LOOK_KEYS = ["filter", "position", "zoom", "textures"] as const;

export const hasOwnLook = (settings: CardSettings) =>
  LOOK_KEYS.some((key) => settings[key] !== undefined);

const withCard = (doc: DocumentCard, settings: CardSettings): DocumentCard => ({
  ...doc,
  style: {
    typography: doc.style?.typography ?? "sans",
    paperStyle: doc.style?.paperStyle ?? null,
    paperTexture: doc.style?.paperTexture ?? null,
    coverSettings: doc.style?.coverSettings ?? null,
    cardSettings: { ...settings },
  },
});

// One bento row is 15rem; one column is drawn at 14rem with the grid's 1rem gap.
const SIZE_BOX: Record<BentoSize, string> = {
  "1x1": "w-56 h-60",
  "2x1": "w-[29rem] h-60",
  "1x2": "w-56 h-[31rem]",
  "2x2": "w-[29rem] h-[31rem]",
};

const choice = (active: boolean) =>
  cn(
    "rounded-none border hairline bg-transparent text-left px-3 py-2 text-sm transition-colors cursor-pointer",
    active ? "border-accent" : "hover:border-accent/60",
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
  const setLook = (next: CoverImageSettings) =>
    onChange({
      ...settings,
      filter: next.filter,
      position: next.position,
      zoom: next.zoom,
      textures: next.textures,
    });
  const panelProps = {
    coverImage: doc.coverImageUrl ?? "",
    settings: look,
    onSettingsChange: setLook,
    card: true,
  };

  return (
    <section className="flex flex-col gap-6">
      <header>
        <h2 className="text-xs font-mono uppercase tracking-wider text-foreground/60">
          {t("cardTitle")}
        </h2>
        <p className="mt-1 text-xs text-foreground/50">{t("cardHint")}</p>
      </header>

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
                {selected === id && <Check className="size-4 text-accent" />}
              </span>
              {id === fallback && (
                <span className="text-[10px] font-mono uppercase tracking-wider text-foreground/50">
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
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={!ownLook}
                onClick={() => onChange({ model: settings.model })}
                className={choice(!ownLook)}
              >
                {t("lookInherit")}
              </button>
              <button
                type="button"
                aria-pressed={ownLook}
                onClick={() => !ownLook && setLook(look)}
                className={choice(ownLook)}
              >
                {t("lookOwn")}
              </button>
            </div>
            {ownLook && (
              <div className="mt-3 flex flex-col divide-y divide-border border hairline">
                <CoverFramePanel {...panelProps} />
                <CoverLookPanel {...panelProps} />
              </div>
            )}
          </>
        ) : (
          <p className="text-xs text-foreground/50">{t("lookNoCover")}</p>
        )}
      </div>
    </section>
  );
}

/** The chosen card in every bento size it takes, with the editor's current data. */
export function PublishCardPreview({
  doc,
  settings,
}: {
  doc: DocumentCard;
  settings: CardSettings;
}) {
  const t = useTranslations("publish");
  const data = withCard(doc, settings);
  const def = FEED_CARDS[feedCardType(data)];
  const Card = def.component;
  const sizes = Object.keys(
    "sizes" in def ? def.sizes : { "1x1": 1 },
  ) as BentoSize[];
  return (
    <section aria-label={t("preview")} className="flex flex-col gap-3">
      <h2 className="text-xs font-mono uppercase tracking-wider text-foreground/60">
        {t("preview")}
      </h2>
      <div inert className="flex flex-wrap items-start gap-4">
        {sizes.map((size) => (
          <figure key={size} className="flex flex-col gap-1">
            <div className={SIZE_BOX[size]}>
              <Card data={data} size={size} />
            </div>
            <figcaption className="text-[10px] font-mono text-foreground/50">
              {size.replace("x", "×")}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
