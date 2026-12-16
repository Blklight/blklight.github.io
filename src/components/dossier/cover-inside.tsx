import type { ReactNode } from "react";
import { DossierProgress } from "./dossier-cover";
import { IndexTab } from "./dossier-sidebar";
import {
  COVER_PAD_X,
  INDEX_TAB_W,
  INDEX_W,
  PANEL_W,
  SHEET_TOP,
} from "./geometry";
import { EASE, TURN_MS } from "./stack-pose";

/** The open cover's back: progress along the top, and the index in its pocket until a sheet covers it. */
export function CoverInside({
  readFlags,
  indexHere,
  children,
}: {
  readFlags: boolean[];
  indexHere: boolean;
  /** The index. */
  children: ReactNode;
}) {
  return (
    <div className="dossier-board-inside absolute inset-0 overflow-hidden">
      <DossierProgress
        readFlags={readFlags}
        className="absolute top-3 opacity-80"
        style={{ left: COVER_PAD_X, right: COVER_PAD_X }}
      />
      {/* Leaves for the side of the screen as the first sheet turns over its place. */}
      <div
        aria-hidden={indexHere ? undefined : true}
        inert={indexHere ? undefined : true}
        className="absolute h-[calc(100%-8rem)] motion-reduce:!transition-none"
        style={{
          top: SHEET_TOP + 16,
          left: (PANEL_W - INDEX_W - INDEX_TAB_W) / 2,
          transform: indexHere
            ? "rotate(-0.6deg)"
            : `translateX(-${PANEL_W}px)`,
          transition: `transform ${TURN_MS}ms ${EASE}`,
        }}
      >
        {children}
        <IndexTab />
      </div>
      <div
        aria-hidden
        className="dossier-board pointer-events-none absolute inset-x-0 bottom-0 h-40 shadow-[0_-6px_14px_rgb(0_0_0/0.35)] [clip-path:polygon(0_45%,58%_0,100%_38%,100%_100%,0_100%)]"
      />
    </div>
  );
}
