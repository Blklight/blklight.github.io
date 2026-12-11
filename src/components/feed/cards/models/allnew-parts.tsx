"use client";

import { ImageTextures } from "@/components/image-filters/image-textures";
import { PrintLayer } from "@/components/image-filters/print";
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
  const duotone = `duo-${typeKey(data.typeName)}`;
  const print = look.print(data.coverImageUrl, duotone);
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
          filter: look.filter(duotone),
        }}
      />
      {print && <PrintLayer {...print} />}
      <ImageTextures textures={look.textures} />
    </>
  );
}
