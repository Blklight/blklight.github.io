"use client";

import type { ReactNode } from "react";
import { type BentoCardProps, hash } from "@/components/bento/bento-layout";
import { ChamferPop } from "@/components/ui/chamfer-pop";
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
  pop,
  className,
  children,
}: {
  card: string;
  shape?: Shape;
  /** Shared hover effect from globals.css, on top of the model's own. */
  hover?: "pop" | "misreg";
  /** Fillet only: always-on block shadow that follows the cut (ChamferPop static). */
  pop?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const base = "group/card relative h-full overflow-hidden @container";
  if (shape) {
    const card_ = (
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
    // box-shadow can't follow the cut: ChamferPop's static extrude draws the
    // same 8 stacked 1px steps as shadow-pop-bl-static along the silhouette.
    // pt-2 pr-2 keep the lifted face inside the cell.
    return pop ? (
      <ChamferPop
        variant="static"
        corners={shape.corners}
        dir="bl"
        offset={8}
        className="h-full pt-2 pr-2"
      >
        {card_}
      </ChamferPop>
    ) : (
      card_
    );
  }
  return (
    <div data-card={card} data-hover={hover} className={cn(base, className)}>
      {children}
    </div>
  );
}

/**
 * Breathing room at a cut corner: the two sides that meet there get padding
 * as deep as the cut, so content keeps ~16px off the diagonal. Put it after the
 * model's base padding and before any deeper one it must keep (e.g. pt-14).
 */
const ROOM: Record<Corner, [string, string]> = {
  tl: ["pt-6 pl-6", "pt-5 pl-5"],
  tr: ["pt-6 pr-6", "pt-5 pr-5"],
  bl: ["pb-6 pl-6", "pb-5 pl-5"],
  br: ["pb-6 pr-6", "pb-5 pr-5"],
};
export const chamferRoom = (shape?: Shape) =>
  (shape?.corners ?? []).map((c) => ROOM[c][shape?.big ? 0 : 1]).join(" ");

/** Tab side follows the shape: away from a cut top-left corner. */
export const tabCorners = (shape?: Shape): Corner[] => shape?.corners ?? [];
