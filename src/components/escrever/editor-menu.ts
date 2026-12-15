/** The editor's floating menus sit inside the paper: the interface font is set here, or they take the text's. */
export const EDITOR_MENU =
  "rounded-xs border border-foreground bg-popover background-texture p-1.5 font-mono text-xs text-popover-foreground shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]";

/** The insert menu at its widest, in pixels. */
export const MENU_WIDTH = 510;
/** The insert menu's full height, in pixels. */
const FULL = 300;
const GAP = 16;

/** Which side of a line a menu opens on, and how tall it can be there before it scrolls. */
export function menuRoom(line: { top: number; bottom: number }) {
  const under = window.innerHeight - line.bottom - GAP;
  const over = line.top - GAP;
  const below = under >= FULL || under >= over;
  return { below, maxHeight: below ? under : over };
}

/** Where an arrow key goes in a menu laid out in rows: sideways to the next item, up and down to the closest one in the next row. */
export function arrowTarget(
  key: string,
  index: number,
  boxes: { left: number; top: number; width: number }[],
): number {
  const step = key === "ArrowDown" || key === "ArrowRight" ? 1 : -1;
  const wrapped = (index + step + boxes.length) % boxes.length;
  if (key === "ArrowLeft" || key === "ArrowRight") return wrapped;
  const from = boxes[index];
  const ahead = boxes.filter((b) => (b.top - from.top) * step > 1);
  if (ahead.length === 0) return wrapped;
  const row = ahead.reduce((a, b) => ((b.top - a.top) * step < 0 ? b : a)).top;
  const center = (b: { left: number; width: number }) => b.left + b.width / 2;
  const away = (b: { left: number; width: number }) =>
    Math.abs(center(b) - center(from));
  return boxes.indexOf(
    ahead
      .filter((b) => Math.abs(b.top - row) <= 1)
      .reduce((a, b) => (away(b) < away(a) ? b : a)),
  );
}
