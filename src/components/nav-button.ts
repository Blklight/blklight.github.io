/** The navbar's icon buttons (navigation, search, theme): same size and feedback, inverted while what they open is open. */
export const NAV_BUTTON =
  "flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xs px-2 text-foreground outline-none transition-colors hover:bg-foreground/[0.08] active:bg-foreground/[0.14] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground data-popup-open:bg-foreground data-popup-open:text-background motion-reduce:transition-none";

/** What they open: the same sheet, hanging from the navbar; on phones it takes the screen's width. */
export const NAV_MENU =
  "rounded-xs border border-foreground ring-0 max-md:w-[calc(100vw-10px)]";

export const NAV_MENU_OFFSET = 8;

export const NAV_MENU_ROW =
  "cursor-pointer gap-3 rounded-xs py-2 max-md:min-h-11";

export const NAV_MENU_LABEL = "font-mono text-xs uppercase tracking-wider";
