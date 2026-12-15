"use client";

import type { ReactNode } from "react";
import { INK } from "@/components/profile/folder-tabs";
import { cn } from "@/lib/utils";

// The doc tabs' dip turned on its side: the tab's face curves back into the column's edge.
const EDGE = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 56' preserveAspectRatio='none'><path d='M0 0C0 28 40 28 40 56H0Z'/></svg>")}")`;

function EdgeCurve({
  left,
  bottom,
  skin,
}: {
  left: boolean;
  bottom?: boolean;
  skin: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative block h-10 self-stretch",
        skin,
        !left && "-scale-x-100",
        bottom ? "-mt-px -scale-y-100" : "-mb-px",
      )}
      style={{
        maskImage: EDGE,
        WebkitMaskImage: EDGE,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }}
    />
  );
}

/**
 * A side column that opens only from its tab. The tab rides on the column's edge: on the screen edge while
 * closed, glued to the column when open, then in the column's paper with its 1px edge drawn around the curves.
 * The column spans from `--notebook-top` (below the navbar) to the bottom of the screen.
 */
export function EdgeDrawer({
  side,
  label,
  icon,
  open,
  onToggle,
  children,
}: {
  side: "left" | "right";
  label: string;
  icon: ReactNode;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const left = side === "left";
  const skin = open ? "background-texture bg-background text-foreground" : INK;
  return (
    <aside
      aria-label={label}
      className={cn(
        "fixed top-(--notebook-top,0px) bottom-0 z-40 max-w-[85vw] border-foreground bg-background text-foreground transition-transform duration-300 ease-out motion-reduce:transition-none",
        left ? "left-0 w-80 border-r" : "right-0 w-96 border-l",
        open
          ? "translate-x-0 shadow-xl"
          : left
            ? "-translate-x-full"
            : "translate-x-full",
      )}
    >
      <div
        inert={!open}
        className="background-texture h-full overflow-y-auto overscroll-contain [scrollbar-width:thin]"
      >
        {children}
      </div>
      <div
        className={cn(
          "absolute bottom-24 flex flex-col md:top-6 md:bottom-auto",
          left ? "left-[calc(100%-1px)]" : "right-[calc(100%-1px)]",
          open &&
            (left
              ? "drop-shadow-[1px_0_0_var(--foreground)]"
              : "drop-shadow-[-1px_0_0_var(--foreground)]"),
        )}
      >
        <EdgeCurve left={left} skin={skin} />
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={cn(
            skin,
            "relative flex items-center gap-1.5 px-2 py-4 font-mono text-xs uppercase tracking-wider outline-none [writing-mode:vertical-rl] focus-visible:underline [&_svg]:size-3.5",
            left && "rotate-180",
          )}
        >
          {icon}
          {label}
        </button>
        <EdgeCurve left={left} bottom skin={skin} />
      </div>
    </aside>
  );
}
