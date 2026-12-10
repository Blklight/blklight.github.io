"use client";

import { ImageTextures } from "@/components/image-filters/image-textures";
import { DitherSpotlight } from "@/components/onboarding/dither-spotlight";
import type { Corner } from "@/components/ui/chamfer-utils";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { derivePaperDesign } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import { cardLook } from "./card-look";
import {
  CardMeta,
  CardTags,
  CardTitle,
  cardFont,
  FitText,
  TypeTab,
} from "./parts";
import {
  type CardProps,
  pick,
  type Shape,
  Shell,
  surfaceOf,
  tabCorners,
  tall,
  wide,
} from "./shell";

export type { CardProps } from "./shell";

/** Flat and plain: a pale surface, a heavy rule, the dither on hover. */
export function TextCard({ data }: CardProps) {
  const surface = surfaceOf(data.id);
  return (
    <Shell
      card="text"
      shape={{ kind: "flat" }}
      className={cn(surface.wash, "book:mix-blend-multiply")}
    >
      <DitherSpotlight
        radius={130}
        className={cn(surface.dot, "opacity-100 dark:opacity-30")}
      />
      <TypeTab type={data.typeName} tone="auto" />
      <div className="relative h-full flex flex-col p-5 pt-12 pointer-events-none [&_a]:pointer-events-auto">
        <CardTitle
          doc={data}
          className={cn(
            "text-xl @xs:text-2xl leading-tight line-clamp-3",
            cardFont(data),
          )}
        />
        {data.abstract && (
          <p
            className={cn(
              "mt-2 text-sm text-foreground/75 line-clamp-3",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <CardMeta
          doc={data}
          className="mt-auto pt-4"
          muted="text-foreground/75"
        />
      </div>
    </Shell>
  );
}

/** The author's paper: color, texture, and typeface carried into the feed. */
export function PaperCard({ data, size }: CardProps) {
  const design = derivePaperDesign(
    data.style ?? { typography: "sans", paperStyle: null, paperTexture: null },
  );
  const shape: Shape = {
    kind: "fillet",
    corners: pick(data.id, [["tr"], ["br"]] as Corner[][]),
    big: tall(size),
  };
  return (
    <Shell card="paper" shape={shape} hover="misreg">
      <PaperSurface
        paperColors={design.paperColors}
        paperTexture={design.paperTexture}
        textureStyle={design.textureStyle}
        className="h-full border-0"
        contentClassName="h-full"
      >
        <TypeTab type={data.typeName} corners={tabCorners(shape)} inset />
        <div
          className="h-full flex flex-col p-6 pt-19"
          style={{ color: design.paperColors?.text ?? undefined }}
        >
          <CardTitle
            doc={data}
            className={cn(
              tall(size)
                ? "text-2xl @xs:text-3xl leading-[1.1]"
                : "text-xl @xs:text-2xl leading-[1.15] line-clamp-3",
              design.fontClass,
            )}
          />
          {data.abstract && (
            <p
              className={cn(
                "mt-3 text-sm leading-relaxed",
                tall(size) ? "line-clamp-8" : "line-clamp-2",
                design.fontClass,
              )}
            >
              {data.abstract}
            </p>
          )}
          {tall(size) && <CardTags doc={data} className="mt-4" />}
          <div
            className="mt-auto pt-3 border-t"
            style={{ borderColor: design.paperColors?.border ?? undefined }}
          >
            <CardMeta doc={data} />
          </div>
        </div>
      </PaperSurface>
    </Shell>
  );
}

/** Rounded poster: the cover in a duotone, real colors on hover. */
export function CoverCard({ data, size }: CardProps) {
  const surface = surfaceOf(data.id);
  const cover = data.coverImageUrl ?? "";
  const look = cardLook(data.style);
  return (
    <Shell
      card="cover"
      shape={{ kind: "round" }}
      className="bg-dark text-light"
    >
      {/* One scaling wrapper: the duotone filter rasterizes once, the GPU scales the layer. */}
      <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:transition-none">
        {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          style={look.imageStyle}
          className="absolute inset-0 size-full object-cover"
        />
        {/* biome-ignore lint/performance/noImgElement: same cover, duotone layer */}
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            ...look.imageStyle,
            filter: look.filter(`duo-${surface.id}`),
          }}
          className="absolute inset-0 size-full object-cover transition-opacity duration-700 ease-out group-hover/card:opacity-0 motion-reduce:transition-none"
        />
        <ImageTextures textures={look.textures} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-dark/95 via-dark/40 to-transparent" />
      <TypeTab type={data.typeName} tone="paper" inset />
      <div className="relative h-full flex flex-col justify-end p-6">
        <CardTitle
          doc={data}
          className={cn(
            "leading-[1.15]",
            cardFont(data),
            size === "2x2" ? "text-3xl @lg:text-4xl" : "text-2xl",
          )}
        >
          <span className="box-decoration-clone bg-dark px-1.5 py-0.5">
            {data.title}
          </span>
        </CardTitle>
        {data.abstract && size !== "1x1" && (
          <p
            className={cn(
              "mt-3 text-sm text-light/80 line-clamp-2 max-w-prose",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <CardMeta doc={data} className="mt-4" muted="text-light/70" />
      </div>
    </Shell>
  );
}

/**
 * The allnew article card: solid surface, title, a large cover, description.
 * Tall cells stack; wide cells put the cover beside the text.
 */
export function MediaCard({ data, size }: CardProps) {
  const surface = surfaceOf(data.id);
  const shape: Shape = {
    kind: "fillet",
    corners: pick(data.id, [["bl"], ["tr", "bl"]] as Corner[][]),
    big: true,
    bordered: false,
  };
  const side = wide(size);
  const look = cardLook(data.style);
  return (
    <Shell card="media" shape={shape} className={surface.solid}>
      <TypeTab type={data.typeName} corners={tabCorners(shape)} inset />
      <div
        className={cn(
          "h-full flex gap-4 p-6 pt-19",
          side ? "flex-row" : "flex-col",
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden rounded-md border-2 border-dark",
            side ? "w-1/2 shrink-0" : "order-2 flex-1 min-h-40",
          )}
        >
          {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
          <img
            src={data.coverImageUrl ?? ""}
            alt=""
            loading="lazy"
            decoding="async"
            style={look.imageStyle}
            className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:transition-none"
          />
          <ImageTextures textures={look.textures} />
        </div>
        <div
          className={cn(
            "flex flex-col gap-3 min-w-0",
            side ? "flex-1" : "contents",
          )}
        >
          <CardTitle
            doc={data}
            className={cn(
              "order-1 leading-tight",
              cardFont(data),
              side ? "text-xl line-clamp-2" : "text-2xl line-clamp-3",
            )}
          />
          {data.abstract && (
            <p
              className={cn(
                "order-3 text-sm text-dark",
                cardFont(data),
                side ? "line-clamp-2" : "line-clamp-3",
              )}
            >
              {data.abstract}
            </p>
          )}
          <CardMeta
            doc={data}
            className={cn("order-4", side && "mt-auto")}
            muted="text-dark"
          />
        </div>
      </div>
    </Shell>
  );
}

export function HeadlineCard({ data, size }: CardProps) {
  const surface = surfaceOf(data.id);
  return (
    <Shell
      card="headline"
      hover="misreg"
      shape={{ kind: "pill" }}
      className="bg-dark text-light dark:bg-card"
    >
      <TypeTab type={data.typeName} tone="paper" inset />
      <div className="h-full flex flex-col p-6 pt-19">
        <CardTitle
          doc={data}
          fit
          className={cn(
            "font-black tracking-tight leading-[0.95] line-clamp-4",
            cardFont(data),
            size === "1x1" ? "text-3xl" : "text-4xl @md:text-5xl",
            surface.onDark,
          )}
        />
        {data.abstract && size !== "1x1" && (
          <FitText
            className={cn(
              "mt-4 text-sm text-light/70 line-clamp-3 max-w-prose",
              cardFont(data),
            )}
          >
            {data.abstract}
          </FitText>
        )}
        <CardMeta
          doc={data}
          className="mt-auto shrink-0 pt-4"
          muted="text-light/60"
        />
      </div>
    </Shell>
  );
}
