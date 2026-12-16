import type { CSSProperties, ReactNode } from "react";
import type { DossierSection } from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import {
  BOARD_EAR_SLOTS,
  EAR_W,
  earSlot,
  LAYER,
  PANEL_W,
  SHEET_BOTTOM,
  TAB_NUM_W,
  TAB_TEXT_W,
} from "./geometry";
import { EASE, EDGE_MS, TURN_MS } from "./stack-pose";

/** Diagonal cut on both ends, like a divider tab. */
const EAR_CLIP =
  "[clip-path:polygon(0_0,100%_0.85rem,100%_calc(100%-0.85rem),0_100%)]";
const EAR_CLIP_LEFT =
  "[clip-path:polygon(0_0.85rem,100%_0,100%_100%,0_calc(100%-0.85rem))]";

/** A board ear: part of the cover (or the folder's back), same board and color. Never resizes. */
export function Ear({
  slot,
  total,
  side = "right",
  active,
  label,
  className,
  style,
  onClick,
}: {
  slot: number;
  total: number;
  side?: "left" | "right";
  active?: boolean;
  label: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "true" : undefined}
      onClick={onClick}
      className={cn(
        "absolute flex flex-col items-center justify-center font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em]",
        "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current",
        side === "right"
          ? cn("left-[calc(100%-1px)]", EAR_CLIP)
          : cn("right-[calc(100%-1px)]", EAR_CLIP_LEFT),
        className,
      )}
      style={{ ...earSlot(slot, total), width: EAR_W, ...style }}
    >
      <span className="[writing-mode:vertical-rl]">{label}</span>
    </button>
  );
}

/** Section ears always come in this many positions, so every trail's ears have one size. */
export const EAR_POSITIONS = 4;
/** Between two ears, in px. */
const EAR_GAP = 4;
/** A plain rectangle under the title, against the sheet; only the number's end is cut. */
const TAB_CLIP = `polygon(0 0, ${TAB_TEXT_W}px 0, 100% 0.85rem, 100% calc(100% - 0.85rem), ${TAB_TEXT_W}px 100%, 0 100%)`;

/**
 * Section indices whose ears show when the first `passed` sections are turned:
 * the last few on the cover's side and the next few on the pile's, never two
 * in one position of the same side.
 */
export function visibleEars(count: number, passed: number): number[] {
  return Array.from({ length: count }, (_, i) => i).filter(
    (i) => i >= passed - EAR_POSITIONS && i < passed + EAR_POSITIONS,
  );
}

/**
 * Section ears, as divider sheets in the pile: the title strip lies under the
 * pile's edge and only the number sticks out of the board. The current one
 * comes on top of the pile, against its document, showing its title. Once a
 * section's sheets are all turned onto the cover, its ear turns with them.
 */
export function DossierTabs({
  sections,
  activeSectionId,
  passed = 0,
  doneIds,
  onSection,
  spine = 0,
}: {
  sections: DossierSection[];
  activeSectionId?: string;
  /** How many sections, from the first, are turned onto the cover. */
  passed?: number;
  /** Sections whose documents are all read: a check under the number. */
  doneIds?: string[];
  onSection: (id: string) => void;
  /** Spine width: turned ears pivot on its middle, like the sheets. */
  spine?: number;
}) {
  return (
    <nav
      aria-label="Divisórias"
      className="absolute"
      style={{
        top: earSlot(1, BOARD_EAR_SLOTS).top,
        bottom: SHEET_BOTTOM + 12,
        left: PANEL_W - TAB_TEXT_W,
        width: TAB_TEXT_W + TAB_NUM_W,
      }}
    >
      {visibleEars(sections.length, passed).map((i) => {
        const s = sections[i];
        const current = s.id === activeSectionId;
        const turned = i < passed;
        const done = doneIds?.includes(s.id);
        const number = String(i + 1).padStart(2, "0");
        return (
          <div
            key={s.id}
            className="absolute inset-x-0 motion-reduce:!transition-none"
            style={{
              top: `${((i % EAR_POSITIONS) * 100) / EAR_POSITIONS}%`,
              height: `calc(${100 / EAR_POSITIONS}% - ${EAR_GAP}px)`,
              zIndex: turned
                ? LAYER.earTurned
                : current
                  ? LAYER.earActive
                  : LAYER.earUnder,
              transform: `perspective(2800px) rotateY(${turned ? -180 : 0}deg)`,
              transformOrigin: `${TAB_TEXT_W - PANEL_W - spine / 2}px 50%`,
              transition: `transform ${TURN_MS}ms ${EASE}, z-index 0s ${EDGE_MS}ms`,
            }}
          >
            <button
              type="button"
              aria-current={current ? "true" : undefined}
              aria-label={`${number} ${s.title}${done ? ", concluída" : ""}`}
              onClick={() => onSection(s.id)}
              className={cn(
                "background-texture absolute inset-0 flex font-mono text-[0.6rem] font-bold uppercase tracking-[0.08em] text-[oklch(0.18_0_0)] transition-[filter] duration-300",
                "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current",
                !current && "brightness-[0.85] hover:brightness-95",
              )}
              style={{ backgroundColor: s.color, clipPath: TAB_CLIP }}
            >
              <span
                aria-hidden
                className={cn(
                  "flex min-h-0 shrink-0 items-center justify-center px-2 py-2.5 transition-opacity duration-300",
                  current && !turned ? "opacity-100" : "opacity-0",
                )}
                style={{ width: TAB_TEXT_W }}
              >
                <span className="line-clamp-2 max-h-full text-center leading-[1.35] [writing-mode:vertical-rl]">
                  {s.title}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex-1 pt-3.5 text-center",
                  // Seen from behind once turned: mirrored back, as the ear goes past its edge.
                  turned && "-scale-x-100",
                )}
                style={{ transition: `scale 0s ${EDGE_MS}ms` }}
              >
                {number}
                {done && (
                  <span className="mt-1 block text-[0.7rem] leading-none">
                    ✓
                  </span>
                )}
              </span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}
