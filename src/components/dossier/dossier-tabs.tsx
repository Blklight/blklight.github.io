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
  PANEL_PAD_X,
  TAB_NUM_W,
  TAB_TEXT_W,
} from "./geometry";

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
/** The title's strip stops short of the sheet's edge, so none of it shows past it. */
const STRIP_INSET = 2;
const STRIP_W = TAB_TEXT_W - PANEL_GAP_R - STRIP_INSET;
/** Straight up to where the number starts, then cut on both corners. */
const END_CLIP = {
  right: `polygon(0 0, calc(100% - ${TAB_NUM_W}px) 0, 100% 0.85rem, 100% calc(100% - 0.85rem), calc(100% - ${TAB_NUM_W}px) 100%, 0 100%)`,
  left: `polygon(100% 0, ${TAB_NUM_W}px 0, 0 0.85rem, 0 calc(100% - 0.85rem), ${TAB_NUM_W}px 100%, 100% 100%)`,
};
/** Letters pressed into the colored paper: dark groove, light lip below. */
const ENGRAVED =
  "text-[rgb(20_20_28/0.72)] [text-shadow:0_1px_0_rgb(255_255_255/0.7),0_-1px_0_rgb(0_0_0/0.3)]";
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
const END = "absolute pt-3.5 text-center text-[0.6rem] tracking-[0.08em]";

/**
 * A section's ear, part of its first sheet: whatever the sheet does, turned by
 * a click or pulled by the pointer, the ear does too. On the front
 * (`side="right"`) the number sticks out of the board and the title lies on
 * one line over the sheet's edge, on a strip as long as it needs: it grows
 * both ways from the ear's middle, and shifts only to stay on the sheet. From
 * behind (`side="left"`) only the number shows. Drawn only: `DossierTabs`
 * takes the clicks.
 */
export function SheetEar({
  section,
  index,
  side = "right",
  done,
  dim,
}: {
  section: DossierSection;
  index: number;
  side?: "left" | "right";
  done?: boolean;
  /** Not the section being read. */
  dim?: boolean;
}) {
  const paper = { backgroundColor: section.color };
  const middle = earMiddle(index);
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 transition-[filter] duration-300",
        dim && "brightness-[0.85]",
      )}
      // Ears line up with the board, not with their sheet's small offset in the pile.
      style={{
        translate:
          "calc(var(--sink-x, 0px) * -1) calc(var(--sink-y, 0px) * -1)",
      }}
    >
      <div
        className={cn(EAR_PAPER, END)}
        style={{
          ...paper,
          ...earPlace(index),
          ...(side === "right"
            ? {
                left: `calc(100% - ${STRIP_INSET}px)`,
                paddingLeft: PANEL_GAP_R,
              }
            : {
                right: `calc(100% - ${STRIP_INSET}px)`,
                paddingRight: PANEL_GAP_R,
              }),
          width: END_W + STRIP_INSET,
          clipPath: END_CLIP[side],
        }}
      >
        <EarNumber number={earNumber(index)} done={done} />
      </div>
      {side === "right" && (
        <div
          className="absolute inset-y-0 flex flex-col"
          style={{ right: STRIP_INSET, width: STRIP_W }}
        >
          {/* The strip's length comes off both spacers alike: each shrinks by the other's share. */}
          <div style={{ flex: `0 ${100 - middle} ${middle}%` }} />
          <div
            className={cn(
              EAR_PAPER,
              ENGRAVED,
              "flex max-h-full shrink-0 items-center justify-center py-4 text-[0.72rem] tracking-[0.1em]",
            )}
            style={{ ...paper, minHeight: earHeight }}
          >
            <span className="max-h-full overflow-hidden text-ellipsis whitespace-nowrap [writing-mode:vertical-rl]">
              {section.title}
            </span>
          </div>
          <div style={{ flex: `0 ${middle} ${100 - middle}%` }} />
        </div>
      )}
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
 * The folder's section ears as buttons, laid over the ears the sheets carry
 * (`SheetEar`). An ear belongs to its section's first sheet, like a binder's
 * divider: it turns onto the cover with that sheet, and the section's other
 * sheets have none. Goes in the sheets' own box.
 */
export function DossierTabs({
  sections,
  activeSectionId,
  passed = 0,
  doneIds,
  isCarried,
  closed,
  onSection,
  spine = 0,
}: {
  sections: DossierSection[];
  activeSectionId?: string;
  /** How many sections, from the first, have their first sheet turned onto the cover. */
  passed?: number;
  /** Sections whose documents are all read: a check under the number. */
  doneIds?: string[];
  /** The section's first sheet is drawn and shows the ear; otherwise (too deep in its pile) it is drawn here. */
  isCarried?: (id: string) => boolean;
  /** Folder closed: under the cover. */
  closed?: boolean;
  onSection: (id: string) => void;
  /** Spine width: turned sheets lie on the other side of it. */
  spine?: number;
}) {
  const t = useTranslations("trail");
  return (
    <nav
      aria-label={t("dividers")}
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: closed ? LAYER.nav : LAYER.ears }}
    >
      {visibleEars(sections.length, passed).map((i) => {
        const s = sections[i];
        const current = s.id === activeSectionId;
        const side = i < passed ? "left" : "right";
        const done = doneIds?.includes(s.id);
        const name = `${earNumber(i)} ${s.title}`;
        const carried = isCarried?.(s.id);
        return (
          <button
            key={s.id}
            type="button"
            aria-current={current ? "true" : undefined}
            aria-label={done ? t("dividerDone", { name }) : name}
            onClick={() => onSection(s.id)}
            className={cn(
              END,
              "pointer-events-auto flex items-start justify-center",
              "focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[oklch(0.18_0_0)]",
              carried
                ? "hover:bg-white/15"
                : cn(EAR_PAPER, !current && "brightness-[0.85]"),
            )}
            style={{
              ...earPlace(i),
              ...(side === "right"
                ? { left: "100%", paddingLeft: PANEL_GAP_R }
                : {
                    right: `calc(200% + ${2 * PANEL_PAD_X + spine}px)`,
                    paddingRight: PANEL_GAP_R,
                  }),
              width: END_W,
              clipPath: END_CLIP[side],
              backgroundColor: carried ? undefined : s.color,
            }}
          >
            {!carried && (
              <span aria-hidden>
                <EarNumber number={earNumber(i)} done={done} />
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
