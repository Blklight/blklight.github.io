"use client";

import { ImageTextures } from "@/components/image-filters/image-textures";
import { cn } from "@/lib/utils";
import { cardLook } from "../card-look";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell, surfaceOf } from "../shell";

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
      <div className="relative h-full flex flex-col justify-end p-4 pt-14">
        <CardTitle
          doc={data}
          className={cn("leading-[1.15]", cardFont(data), CARD_TITLE)}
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
