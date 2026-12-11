"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { filterUrl } from "./presets";
import type { PrintTexture } from "./print/textures";
import { usePrint } from "./print/use-print";

/**
 * An image with a print texture. The plain <img> stays for layout, alt and
 * SSR (with the ink as an SVG filter); the textured bitmap fades in on a
 * canvas above it once the shared renderer has drawn it.
 */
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
  const { boxRef, canvasRef, ready } = usePrint({
    src,
    texture,
    ink,
    original,
    overlay,
  });

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)}>
      {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 size-full object-cover"
        style={{ filter: ink && !original ? filterUrl(ink) : undefined }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          "absolute inset-0 size-full opacity-0 transition-opacity duration-300",
          ready && "opacity-100",
        )}
      />
      {children}
    </div>
  );
}
