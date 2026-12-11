"use client";

import { ImageTextures } from "@/components/image-filters/image-textures";
import { PrintLayer } from "@/components/image-filters/print";
import type { Corner } from "@/components/ui/chamfer-utils";
import { cn } from "@/lib/utils";
import { cardLook } from "../card-look";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import {
  type CardProps,
  chamferRoom,
  pick,
  type Shape,
  Shell,
  surfaceOf,
  tabCorners,
  wide,
} from "../shell";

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
  const print = data.coverImageUrl && look.print(data.coverImageUrl);
  return (
    <Shell card="media" shape={shape} pop className={surface.solid}>
      <TypeTab type={data.typeName} corners={tabCorners(shape)} inset />
      <div
        className={cn(
          "h-full flex gap-4 p-4",
          chamferRoom(shape),
          "pt-14",
          side ? "flex-row" : "flex-col",
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden rounded-md border-2 border-dark",
            side ? "w-1/2 shrink-0 min-h-56" : "order-2 flex-1 min-h-40",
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
          {print && <PrintLayer {...print} />}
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
            className={cn("order-1 leading-tight", cardFont(data), CARD_TITLE)}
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
          <CardMeta doc={data} className="order-4 mt-auto" muted="text-dark" />
        </div>
      </div>
    </Shell>
  );
}
