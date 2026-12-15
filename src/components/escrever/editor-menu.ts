/** The editor's floating menus sit inside the paper: the interface font is set here, or they take the text's. */
export const EDITOR_MENU =
  "rounded-xs border border-foreground bg-popover p-1.5 font-mono text-xs text-popover-foreground shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]";

/** The insert menu's full height, in pixels. */
const FULL = 380;
const GAP = 16;

/** Which side of a line a menu opens on, and how tall it can be there before it scrolls. */
export function menuRoom(line: { top: number; bottom: number }) {
  const under = window.innerHeight - line.bottom - GAP;
  const over = line.top - GAP;
  const below = under >= FULL || under >= over;
  return { below, maxHeight: below ? under : over };
}
