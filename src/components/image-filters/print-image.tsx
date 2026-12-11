"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { filterUrl } from "./presets";
import type { PrintTexture } from "./print/ids";
import PrintLayer from "./print/print-layer";

/** An image with a print texture over it (the lab's preview). */
export function PrintImage({
  src,
  texture,
  ink,
  original = false,
  overlay = false,
  alt = "",
  className,
  children,
}: {
  src: string;
  texture: PrintTexture;
  ink?: string | null;
  original?: boolean;
  overlay?: boolean;
  alt?: string;
  className?: string;
  /** Layers over the print, e.g. ImageTextures (grain, veil). */
  children?: ReactNode;
}) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 size-full object-cover"
        style={{ filter: ink && !original ? filterUrl(ink) : undefined }}
      />
      <PrintLayer
        src={src}
        texture={texture}
        ink={ink}
        original={original}
        overlay={overlay}
      />
      {children}
    </div>
  );
}
