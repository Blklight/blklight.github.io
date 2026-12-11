"use client";

import { cn } from "@/lib/utils";
import { usePrint } from "./use-print";

export type PrintLayerProps = Parameters<typeof usePrint>[0] & {
  className?: string;
};

/** The textured print as a canvas filling its parent; fades in once drawn,
 * so the image under it shows until then (or for good, without WebGL/CORS). */
export default function PrintLayer({ className, ...options }: PrintLayerProps) {
  const { canvasRef, ready } = usePrint(options);
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-300",
        ready && "opacity-100",
        className,
      )}
    />
  );
}
