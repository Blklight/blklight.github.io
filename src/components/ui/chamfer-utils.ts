import type * as React from "react";
import { cn } from "@/lib/utils";

export type Corner = "tl" | "tr" | "br" | "bl";
export type Size = "xs" | "sm" | "md" | "lg" | "xl" | number;

export function chamferClass(
  corners: "all" | Corner[] = "all",
  size: Size = "md",
) {
  return cn(
    "chamfer",
    typeof size === "string" && size !== "md" && `chamfer-${size}`,
    corners === "all" ? "chamfer-all" : corners.map((c) => `chamfer-${c}`),
  );
}

export function chamferStyle(size: Size): React.CSSProperties | undefined {
  return typeof size === "number"
    ? ({ "--c": `${size}px` } as React.CSSProperties)
    : undefined;
}

export interface ChamferBase {
  corners?: "all" | Corner[];
  size?: Size;
  /** Desenha contorno de 1px que acompanha as diagonais */
  bordered?: boolean;
}

/**
 * Chamfer silhouette pulled `inset` px INTO the box: the box shrinks `inset` on
 * each side and active legs shrink `inset × (2 − √2)`, so straight and diagonal
 * edges sit the same depth inside. Hides the 1px anti-aliasing fringe of a
 * shadow layer moving along the 45° cut.
 */
export function chamferShadowStyle(
  corners: "all" | Corner[] = "all",
  inset = 1,
): React.CSSProperties {
  const active = new Set<Corner>(
    corners === "all" ? ["tl", "tr", "br", "bl"] : corners,
  );
  const shrink = Number((inset * (2 - Math.SQRT2)).toFixed(3));
  const e = `${inset}px`;
  const leg = (c: Corner) =>
    active.has(c) ? `max(0px, calc(var(--c, 16px) - ${shrink}px))` : "0px";
  const tl = leg("tl");
  const tr = leg("tr");
  const br = leg("br");
  const bl = leg("bl");
  return {
    clipPath: `polygon(calc(${e} + ${tl}) ${e}, calc(100% - ${e} - ${tr}) ${e}, calc(100% - ${e}) calc(${e} + ${tr}), calc(100% - ${e}) calc(100% - ${e} - ${br}), calc(100% - ${e} - ${br}) calc(100% - ${e}), calc(${e} + ${bl}) calc(100% - ${e}), ${e} calc(100% - ${e} - ${bl}), ${e} calc(${e} + ${tl}))`,
  };
}
