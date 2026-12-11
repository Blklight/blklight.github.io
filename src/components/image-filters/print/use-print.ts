"use client";

import { useEffect, useRef, useState } from "react";
import { renderPrint } from "./engine";
import type { PrintTexture } from "./textures";

type Options = {
  src: string;
  texture: PrintTexture;
  ink?: string | null;
  original?: boolean;
  overlay?: boolean;
};

/** Measures the box (debounced) and paints its print into the canvas. */
export function usePrint({ src, texture, ink, original, overlay }: Options) {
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

  return { boxRef, canvasRef, ready };
}
