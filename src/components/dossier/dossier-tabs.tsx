import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import type { DossierSection } from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import {
  EAR_W,
  EARS_BOTTOM,
  EARS_TOP,
  earSlot,
  LAYER,
  PANEL_GAP_R,
  PANEL_W,
  SHEET_BOTTOM,
  SHEET_TOP,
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
/** The part of an ear past the sheet: the board's small gap, then the number, cut at its end. */
const END_W = PANEL_GAP_R + TAB_NUM_W;
/** The title's strip stops at the sheet's edge: longer than the ear, it must not show over the board. */
const STRIP_W = TAB_TEXT_W - PANEL_GAP_R;
const END_CLIP = `polygon(0 0, ${PANEL_GAP_R}px 0, 100% 0.85rem, 100% calc(100% - 0.85rem), ${PANEL_GAP_R}px 100%, 0 100%)`;
const EAR_PAPER =
  "background-texture font-mono font-bold uppercase text-[oklch(0.18_0_0)]";
/** An ear's share of the sheet's height, and where its middle is, in %. */
const EAR_H = (100 - EARS_TOP - EARS_BOTTOM) / EAR_POSITIONS;
const earMiddle = (i: number) => EARS_TOP + EAR_H * ((i % EAR_POSITIONS) + 0.5);
const earHeight = `calc(${EAR_H}% - ${EAR_GAP}px)`;
const earPlace = (i: number) => ({
  top: `calc(${earMiddle(i) - EAR_H / 2}% + ${EAR_GAP / 2}px)`,
  height: earHeight,
});

function EarNumber({ number, done }: { number: string; done?: boolean }) {
  return (
    <>
      {number}
      {done && <span className="mt-1 block text-[0.7rem] leading-none">✓</span>}
    </>
  );
}

const earNumber = (i: number) => String(i + 1).padStart(2, "0");
const END =
  "absolute right-0 pt-3.5 text-center text-[0.6rem] tracking-[0.08em]";

/**
 * The section's ear as its first sheet carries it: the number where the
 * folder's own ear is (which takes the clicks), and the title on one line over
 * the sheet's edge. The strip is as long as the title needs, not as the ear:
 * it grows both ways from the ear's middle, and shifts only to stay on the
 * sheet.
 */
export function SheetEar({
  section,
  index,
  done,
  dim,
}: {
  section: DossierSection;
  index: number;
  done?: boolean;
  /** Not on top of the pile: as dark as the folder's other ears. */
  dim?: boolean;
}) {
  const style = { backgroundColor: section.color };
  const middle = earMiddle(index);
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-y-0 transition-[filter] duration-300",
        dim && "brightness-[0.85]",
      )}
      style={{
        left: `calc(100% - ${STRIP_W}px)`,
        width: TAB_TEXT_W + TAB_NUM_W,
      }}
    >
      <div
        className={cn(EAR_PAPER, END)}
        style={{
          ...style,
          ...earPlace(index),
          width: END_W,
          paddingLeft: PANEL_GAP_R,
          clipPath: END_CLIP,
        }}
      >
        <EarNumber number={earNumber(index)} done={done} />
      </div>
      <div
        className="absolute inset-y-0 left-0 flex flex-col"
        style={{ width: STRIP_W }}
      >
        {/* The strip's length comes off both spacers alike: each shrinks by the other's share. */}
        <div style={{ flex: `0 ${100 - middle} ${middle}%` }} />
        <div
          className={cn(
            EAR_PAPER,
            "flex max-h-full shrink-0 items-center justify-center py-4 text-[0.72rem] tracking-[0.1em]",
          )}
          style={{ ...style, minHeight: earHeight }}
        >
          <span className="max-h-full overflow-hidden text-ellipsis whitespace-nowrap [writing-mode:vertical-rl]">
            {section.title}
          </span>
        </div>
        <div style={{ flex: `0 ${middle} ${100 - middle}%` }} />
      </div>
    </div>
  );
}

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
 * Section ears, as divider sheets in the pile: under it, only the number
 * sticks out of the board. The current one's title is on its sheet
 * (`SheetEar`). An ear belongs to its section's first sheet, like a binder's
 * divider: it turns onto the cover with that sheet, and the section's other
 * sheets have none.
 */
export function DossierTabs({
  sections,
  activeSectionId,
  passed = 0,
  doneIds,
  onSection,
  held,
  spine = 0,
}: {
  sections: DossierSection[];
  activeSectionId?: string;
  /** How many sections, from the first, have their first sheet turned onto the cover. */
  passed?: number;
  /** Sections whose documents are all read: a check under the number. */
  doneIds?: string[];
  onSection: (id: string) => void;
  /** The ear following a dragged sheet, at the sheet's angle. */
  held?: { id: string; turn: number };
  /** Spine width: turned ears pivot on its middle, like the sheets. */
  spine?: number;
}) {
  const t = useTranslations("trail");
  return (
    // The sheets' own box, so ears and sheets turn on the same line.
    <nav
      aria-label={t("dividers")}
      className="pointer-events-none absolute"
      style={{
        top: SHEET_TOP,
        bottom: SHEET_BOTTOM,
        left: PANEL_W - PANEL_GAP_R,
        width: END_W,
      }}
    >
      {visibleEars(sections.length, passed).map((i) => {
        const s = sections[i];
        const current = s.id === activeSectionId;
        const dragged = held?.id === s.id;
        const turn = dragged ? held.turn : i < passed ? -180 : 0;
        const turned = turn < -90;
        const done = doneIds?.includes(s.id);
        const name = `${earNumber(i)} ${s.title}`;
        return (
          <div
            key={s.id}
            className="absolute inset-0 has-focus-visible:!z-(--focus-z) motion-reduce:!transition-none"
            style={
              {
                // The sheet carries a copy of the current ear over this one.
                "--focus-z": turned ? LAYER.earTurned : LAYER.earActive,
                zIndex: turned ? LAYER.earTurned : LAYER.earUnder,
                transform: `perspective(2800px) rotateY(${turn}deg)`,
                transformOrigin: `${PANEL_GAP_R - PANEL_W - spine / 2}px 50%`,
                transition: dragged
                  ? "none"
                  : `transform ${TURN_MS}ms ${EASE}, z-index 0s ${EDGE_MS}ms`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              aria-current={current ? "true" : undefined}
              aria-label={done ? t("dividerDone", { name }) : name}
              onClick={() => onSection(s.id)}
              className={cn(
                EAR_PAPER,
                END,
                "pointer-events-auto flex items-start transition-[filter] duration-300",
                "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current",
                !current && "brightness-[0.85] hover:brightness-95",
              )}
              style={{
                backgroundColor: s.color,
                ...earPlace(i),
                width: END_W,
                paddingLeft: PANEL_GAP_R,
                clipPath: END_CLIP,
              }}
            >
              <span
                aria-hidden
                // Seen from behind once turned: mirrored back, as the ear goes past its edge.
                className={cn("flex-1", turned && "-scale-x-100")}
                style={{
                  transition: dragged ? "none" : `scale 0s ${EDGE_MS}ms`,
                }}
              >
                <EarNumber number={earNumber(i)} done={done} />
              </span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}
