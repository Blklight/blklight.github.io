/** Sheets drawn on each side: the pile's top ones and the last ones turned. */
export const DEPTH = 6;

export const TURN_MS = 720;
export const EASE = "cubic-bezier(.45,.05,.2,1)";
/** Share of the turn (in time, under `EASE`) after which a sheet is edge-on and changes piles. */
const EDGE = 0.36;
/** Stacking changes here: until then a turning sheet belongs to the pile it leaves. */
export const EDGE_MS = Math.round(TURN_MS * EDGE);

export interface SheetPose {
  top: boolean;
  /** Face down on the cover's back. */
  turned: boolean;
  /** Distance from the top of its pile. */
  depth: number;
  /** Which side it was on before. */
  wasTurned: boolean;
  /** Not drawn before: it needs a keyframe to start from where it was. */
  fresh: boolean;
}

/**
 * Where sheet `i` sits when `index` is current and `from` was the previous
 * index: sheets before `index` are turned onto the cover, like a book's read
 * pages; `index === count` is the notes page, with every sheet turned.
 * Returns null when the sheet is not drawn (too deep in its pile).
 */
export function sheetPose(
  i: number,
  index: number,
  from: number,
): SheetPose | null {
  const drawnAt = (at: number) => i - at >= -DEPTH && i - at < DEPTH;
  // On a jump, the two faces that were showing stay until covered.
  const leaving = i === from || i === from - 1;
  if (!drawnAt(index) && !leaving) return null;
  const turned = i < index;
  return {
    top: i === index,
    turned,
    depth: Math.min(DEPTH, turned ? index - 1 - i : i - index),
    wasTurned: i < from,
    fresh: !drawnAt(from),
  };
}
