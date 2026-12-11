"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { filterUrl } from "./presets";
import { type PrintTexture, renderPrint } from "./print-shader";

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
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(([entry]) => {
      clearTimeout(timer);
      const { width, height } = entry.contentRect;
      timer = setTimeout(
        () => setSize({ w: Math.round(width), h: Math.round(height) }),
        120,
      );
    });
    observer.observe(box);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!size || size.w < 2 || size.h < 2) return;
    let live = true;
    setReady(false);
    const started = performance.now();
    renderPrint({
      src,
      texture,
      ink,
      original,
      overlay,
      width: size.w,
      height: size.h,
    }).then((bitmap) => {
      const canvas = canvasRef.current;
      if (!live || !bitmap || !canvas) return bitmap?.close();
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext("bitmaprenderer")?.transferFromImageBitmap(bitmap);
      canvas.dataset.renderMs = String(Math.round(performance.now() - started));
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [src, texture, ink, original, overlay, size]);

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
