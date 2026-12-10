"use client";

import type { ReactNode } from "react";
import { type BentoCardProps, hash } from "@/components/bento/bento-layout";
import type { Corner } from "@/components/ui/chamfer-utils";
import { FilletCard } from "@/components/ui/fillet-card";
import { cn } from "@/lib/utils";
import type { DocumentCard } from "@/types/api.types";
import { surfaceFor } from "./card-theme";

export type CardProps = BentoCardProps<DocumentCard>;

export const tall = (size: CardProps["size"]) =>
  size === "1x2" || size === "2x2";
export const wide = (size: CardProps["size"]) =>
  size === "2x1" || size === "2x2";

// Separate bit ranges of the id: size, model rotation, surface, corners.
export const surfaceOf = (id: string) => surfaceFor(hash(id) >>> 12);
export const pick = <T,>(id: string, options: T[]) =>
  options[(hash(id) >>> 8) % options.length];

/** The one shape a class can't draw: corners cut by FilletCard. */
export type Shape = {
  kind: "fillet";
  corners: Corner[];
  big?: boolean;
  bordered?: boolean;
};

/**
 * Card frame: hover group, container queries, clipping, full cell height.
 * The look (radius, border, chamfer, background) is the model's own
 * className; only a fillet needs `shape`.
 */
export function Shell({
  card,
  shape,
  hover,
  className,
  children,
}: {
  card: string;
  shape?: Shape;
  /** Shared hover effect from globals.css, on top of the model's own. */
  hover?: "pop" | "misreg";
  className?: string;
  children: ReactNode;
}) {
  const base = "group/card relative h-full overflow-hidden @container";
  if (shape) {
    return (
      <FilletCard
        data-card={card}
        data-hover={hover}
        corners={shape.corners}
        size={shape.big ? "lg" : "md"}
        radius={4}
        rounded={2}
        bordered={shape.bordered ?? true}
        style={{ height: "100%" }}
        className={cn(base, className)}
      >
        {children}
      </FilletCard>
    );
  }
  return (
    <div data-card={card} data-hover={hover} className={cn(base, className)}>
      {children}
    </div>
  );
}

/** Tab side follows the shape: away from a cut top-left corner. */
export const tabCorners = (shape?: Shape): Corner[] => shape?.corners ?? [];
