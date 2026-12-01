"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";
import {
  type Corner,
  chamferClass,
  chamferShadowStyle,
  chamferStyle,
  type Size,
} from "./chamfer-utils";
import { useFillet } from "./fillet-card";

type Dir = "bl" | "br" | "tl" | "tr";
const MOVE: Record<Dir, [number, number]> = {
  bl: [1, -1],
  br: [-1, -1],
  tl: [1, 1],
  tr: [-1, 1],
};
const EASE = "duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]";

/**
 * Solid shadow that keeps the silhouette of a chamfered child (docs/CHAMFER-POP.md).
 * `box-shadow` ignores clip-path, so two ways around it:
 * - `extrude` (like `.shadow-pop-*`): 1px `drop-shadow`s chained, so the face and its
 *   shadow stay joined by 45° steps. Follows any clip, including FilletCard's.
 * - `layer`: a second, inset silhouette behind the face (detached block). Pass `fillet`
 *   when the child is a FilletCard; keep `corners`/`size` equal to the child's.
 */
export function ChamferPop({
  corners = ["tl", "br"],
  size = "md",
  dir = "bl",
  offset = 6,
  shadow = "var(--foreground)",
  inset = 1,
  variant = "hover",
  mode = "extrude",
  fillet,
  className,
  children,
}: {
  corners?: "all" | Corner[];
  size?: Size;
  /** Side the shadow falls on; the face moves the opposite way. */
  dir?: Dir;
  offset?: number;
  shadow?: string;
  inset?: number;
  /** "static" keeps the shadow cast; "hover" reveals it on hover and focus. */
  variant?: "hover" | "static";
  mode?: "extrude" | "layer";
  fillet?: { radius: number; rounded?: number };
  className?: string;
  children: React.ReactNode;
}) {
  const [x, y] = MOVE[dir];
  const isStatic = variant === "static";
  const vars = {
    "--pop-x": `${x * offset}px`,
    "--pop-y": `${y * offset}px`,
    "--pop-filter": Array.from(
      { length: Math.round(offset) },
      () => `drop-shadow(${-x}px ${-y}px 0 ${shadow})`,
    ).join(" "),
    "--pop-filter-press": Array.from(
      { length: Math.max(1, Math.round(offset * 0.4)) },
      () => `drop-shadow(${-x}px ${-y}px 0 ${shadow})`,
    ).join(" "),
  } as React.CSSProperties;
  const extrude = mode === "extrude";

  const shadowClass = cn(
    "pointer-events-none absolute -z-10",
    isStatic
      ? "opacity-100"
      : cn(
          "opacity-0 transition-opacity group-hover/pop:opacity-100 group-focus-within/pop:opacity-100 motion-reduce:transition-none",
          EASE,
        ),
  );

  return (
    <div className={cn("group/pop relative isolate", className)} style={vars}>
      {extrude ? null : fillet ? (
        <FilletShadow
          corners={corners}
          size={size}
          inset={inset}
          fillet={fillet}
          className={shadowClass}
          background={shadow}
        />
      ) : (
        <div
          aria-hidden
          data-pop-shadow=""
          className={cn(chamferClass(corners, size), "inset-0", shadowClass)}
          style={{
            ...chamferStyle(size),
            ...chamferShadowStyle(corners, inset),
            background: shadow,
          }}
        />
      )}
      <div
        className={cn(
          "h-full",
          isStatic
            ? cn(
                "[transform:translate(var(--pop-x),var(--pop-y))]",
                extrude && "[filter:var(--pop-filter)]",
              )
            : cn(
                "transition-[transform,filter] will-change-transform group-hover/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-focus-within/pop:[transform:translate(var(--pop-x),var(--pop-y))] group-active/pop:[transform:translate(calc(var(--pop-x)*.4),calc(var(--pop-y)*.4))] group-active/pop:duration-150 motion-reduce:transition-none",
                extrude &&
                  "group-hover/pop:[filter:var(--pop-filter)] group-focus-within/pop:[filter:var(--pop-filter)] group-active/pop:[filter:var(--pop-filter-press)]",
                EASE,
              ),
        )}
      >
        {children}
      </div>
    </div>
  );
}

function FilletShadow({
  corners,
  size,
  inset,
  fillet,
  className,
  background,
}: {
  corners: "all" | Corner[];
  size: Size;
  inset: number;
  fillet: { radius: number; rounded?: number };
  className: string;
  background: string;
}) {
  const [ref, clip] = useFillet(
    corners,
    size,
    fillet.radius,
    inset,
    fillet.rounded ?? 0,
  );
  return (
    <div
      ref={ref}
      aria-hidden
      data-pop-shadow=""
      className={className}
      style={{ inset: `${inset}px`, clipPath: clip, background }}
    />
  );
}
