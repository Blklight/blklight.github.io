import type { CSSProperties, ReactNode } from "react";
import {
  type ImageTexture,
  ImageTextures,
} from "@/components/image-filters/image-textures";
import { coverFilterValue } from "@/components/image-filters/presets";
import { PrintLayer } from "@/components/image-filters/print";
import {
  type PrintTexture,
  printInk,
} from "@/components/image-filters/print/ids";
import { cn } from "@/lib/utils";

const KEYWORD_PERCENT: Record<string, number> = {
  left: 0,
  top: 0,
  center: 50,
  right: 100,
  bottom: 100,
};

/** "top left", "center" or "37% 22%" as x/y percentages. */
export function parsePosition(position: string): { x: number; y: number } {
  const parts = position.trim().split(/\s+/);
  if (parts.every((part) => part.endsWith("%"))) {
    const [x, y = x] = parts.map((part) => Number.parseFloat(part));
    return { x, y };
  }
  let x = 50;
  let y = 50;
  for (const part of parts) {
    if (part === "left" || part === "right") x = KEYWORD_PERCENT[part];
    if (part === "top" || part === "bottom") y = KEYWORD_PERCENT[part];
  }
  return { x, y };
}

/** Focal point as 0..1, what the print renderer crops around. */
export function focal(position: string) {
  const { x, y } = parsePosition(position);
  return { fx: x / 100, fy: y / 100 };
}

export type CoverHoverBehavior = "none" | "apply" | "remove";

export const COVER_ASPECTS = ["16/9", "2/1", "3/1", "21/9"] as const;
export type CoverAspect = (typeof COVER_ASPECTS)[number];

export const COVER_ALT_MAX = 200;
export const COVER_CREDIT_MAX = 120;

/** What the cover needs to render; the editor settings and the read design both fit. */
export interface CoverLook {
  position: string;
  borderRadius: number;
  height: number;
  filter: string;
  filterHoverBehavior: CoverHoverBehavior;
  textures?: ImageTexture[];
  print?: PrintTexture | "none";
  printOverlay?: boolean;
  /** 1 = no zoom; scales around the focal point. */
  zoom?: number;
  /** Ratio instead of the fixed height, so the cover follows the paper width. */
  aspect?: CoverAspect | null;
  alt?: string;
  credit?: string;
}

const HOVER_LAYER: Record<CoverHoverBehavior, string> = {
  none: "",
  apply: "opacity-0 group-hover/cover:opacity-100",
  remove: "group-hover/cover:opacity-0",
};

/**
 * The cover frame. A hover behavior crossfades a filtered copy over the
 * original: SVG filters do not interpolate, so animating `filter` would snap.
 */
export function CoverImage({
  src,
  cover,
  fallbackAlt = "",
  className,
  style,
  children,
}: {
  src: string;
  cover: CoverLook;
  fallbackAlt?: string;
  className?: string;
  style?: CSSProperties;
  /** Extra layers inside the frame (the editor's buttons). */
  children?: ReactNode;
}) {
  const filter = coverFilterValue(cover.filter);
  const crossfade = filter !== "none" && cover.filterHoverBehavior !== "none";
  const zoom = cover.zoom && cover.zoom > 1 ? cover.zoom : 1;
  const hasPrint = !!cover.print && cover.print !== "none";
  const printProps = {
    src,
    texture: cover.print as PrintTexture,
    overlay: cover.printOverlay !== false,
    zoom,
    ...focal(cover.position),
  };
  const imageStyle: CSSProperties = {
    objectPosition: cover.position,
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: cover.position,
  };
  const image =
    "absolute inset-0 size-full object-cover transition-[opacity,transform,object-position] ease-out motion-reduce:transition-none";

  return (
    <figure className="m-0">
      <div
        className={cn("group/cover relative overflow-hidden", className)}
        style={{
          borderRadius: cover.borderRadius,
          ...(cover.aspect
            ? { aspectRatio: cover.aspect }
            : { height: cover.height }),
          ...style,
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: arbitrary external URL (user cover); next/image would need remotePatterns for every host */}
        <img
          src={src}
          alt={cover.alt || fallbackAlt}
          className={cn(image, "duration-500")}
          style={{ ...imageStyle, filter: crossfade ? undefined : filter }}
        />
        {crossfade && (
          // biome-ignore lint/performance/noImgElement: same cover, filtered layer
          <img
            src={src}
            alt=""
            aria-hidden
            className={cn(
              image,
              "duration-700",
              HOVER_LAYER[cover.filterHoverBehavior],
            )}
            style={{ ...imageStyle, filter }}
          />
        )}
        {hasPrint && (
          <PrintLayer
            {...printProps}
            {...printInk(crossfade ? "none" : cover.filter)}
          />
        )}
        {hasPrint && crossfade && (
          // The bitmap bakes the ink in, so the filter's hover swaps in a
          // second print in the image's colours; the texture itself stays.
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
              HOVER_LAYER[cover.filterHoverBehavior],
            )}
          >
            <PrintLayer {...printProps} {...printInk(cover.filter)} />
          </div>
        )}
        <ImageTextures textures={cover.textures} />
        {children}
      </div>
      {cover.credit && (
        <figcaption className="mt-1.5 font-mono text-[0.65rem] uppercase tracking-wider opacity-60">
          {cover.credit}
        </figcaption>
      )}
    </figure>
  );
}
