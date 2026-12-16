/**
 * The dossier is laid out at real size and scaled down as one piece when the
 * screen is narrower. The sheet is narrower than the article page, but keeps
 * its padding and type sizes.
 */
export const SHEET_W = 520;
/** Spine side of the sheet: close to the fold. */
export const PANEL_PAD_X = 16;
/** Inset of the content laid on the open cover's back. */
export const COVER_PAD_X = 40;
/** Small gap right of the sheet, so a section ear sits against its document. */
export const PANEL_GAP_R = 14;
export const PANEL_W = PANEL_PAD_X + SHEET_W + PANEL_GAP_R;
export const EAR_W = 44;
/**
 * Section ear: a title strip over the sheet's right padding (tucked under the
 * pile unless current), then the number outside the board.
 */
export const TAB_TEXT_W = 54;
export const TAB_NUM_W = 34;
/** Where section ears go along a sheet's edge, in % of its height: under the board's ear, clear of the page corner. */
export const EARS_TOP = 21;
export const EARS_BOTTOM = 8;
/** Room right of the folder for its ears. */
const RIGHT_W = EAR_W + 8;
export const SPREAD_W = EAR_W + PANEL_W * 2 + RIGHT_W;
/** Small screens show one page at a time: the cover, or the pile with its ears. */
export const SINGLE_W = PANEL_W + RIGHT_W;
/** Stage width under which the folder shows one page at a time. */
export const SINGLE_BELOW = 960;
export const SHEET_TOP = 40;
export const SHEET_BOTTOM = 64;

/** Board ears keep one size: the first of five slots. */
export const BOARD_EAR_SLOTS = 5;

/** The index: its paper, and the tab on its right edge that pulls it out once it is put away. */
export const INDEX_W = 288;
export const INDEX_TAB_W = 34;

/** Vertical slot of ear `i` out of `total`, as percentages of the board height. */
export function earSlot(i: number, total: number) {
  const top = 4;
  const span = 92;
  const size = Math.min(18, span / Math.max(total, 1));
  return { top: `${top + i * size}%`, height: `${size - 0.8}%` };
}

/**
 * Stacking order inside the folder, bottom to top. A sheet's place in each
 * pile depends only on its own index, so paging never restacks the others.
 */
export const LAYER = {
  board: 1,
  earUnder: 5,
  /** First sheet of the pile; each one after it is one less. */
  pile: 1000,
  earActive: 1001,
  nav: 1002,
  cover: 1003,
  /** Section ears turned with the pile, just under the turned sheets. */
  earTurned: 1004,
  /** First turned sheet; each one after it is one more. */
  turned: 1005,
} as const;
