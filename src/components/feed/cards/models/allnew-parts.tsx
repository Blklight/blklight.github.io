"use client";

import { ImageTextures } from "@/components/image-filters/image-textures";
import { cn } from "@/lib/utils";
import { cardLook } from "../card-look";
import { typeKey } from "../card-theme";
import type { CardProps } from "../shell";

/** Pieces shared by the allnew replicas (Pôster, Vertical, Simple). */
export function CardCover({
  data,
  className,
}: CardProps & { className?: string }) {
  if (!data.coverImageUrl) return null;
  const look = cardLook(data.style);
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
      <img
        src={data.coverImageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn("object-cover", className)}
        style={{
          ...look.imageStyle,
          filter: look.filter(`duo-${typeKey(data.typeName)}`),
        }}
      />
      <ImageTextures textures={look.textures} />
    </>
  );
}
