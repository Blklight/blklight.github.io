import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Same S-curve as the folder tabs: the tab's top runs flat, then drops to the body. */
const DIP = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 40' preserveAspectRatio='none'><path d='M0 0C28 0 28 40 56 40H0Z'/></svg>",
)}")`;

/** Paper colors: fixed light stock with ink text in every theme, like the reading notes. The tab is one step darker. */
export const NOTE_PAPER = {
  amarelo: { body: "bg-cyber-yellow-100", tab: "bg-cyber-yellow-300" },
  laranja: { body: "bg-orange-100", tab: "bg-orange-200" },
  magenta: { body: "bg-magenta-100", tab: "bg-magenta-200" },
  azul: { body: "bg-bluesky-100", tab: "bg-bluesky-200" },
  violeta: { body: "bg-blklight-100", tab: "bg-blklight-200" },
} as const;
export type NotePaperColor = keyof typeof NOTE_PAPER;
export const NOTE_COLORS = Object.keys(NOTE_PAPER) as NotePaperColor[];

export const FILED_LABEL = "font-mono text-xs uppercase tracking-widest";

/** A block filed like a folder: a tab on top with what it is, the body framed in the tab color (as the code block), an optional footer on the frame. */
export function Filed({
  id,
  tab,
  color,
  footer,
  children,
}: {
  id?: string;
  tab: ReactNode;
  /** One of the note papers, or a paper of its own. */
  color: NotePaperColor | { tab: string; body: string };
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { tab: tabClass, body } =
    typeof color === "object"
      ? color
      : (NOTE_PAPER[color] ?? NOTE_PAPER.amarelo);
  return (
    <section id={id} className="scroll-mt-24 text-dark">
      <div className="flex items-end">
        <div
          className={cn(
            FILED_LABEL,
            tabClass,
            "background-texture relative flex h-8 min-w-0 items-center gap-1.5 rounded-t-lg pr-1 pl-3",
          )}
        >
          {tab}
        </div>
        <span
          aria-hidden
          className={cn(tabClass, "background-texture -ml-px h-8 w-8 shrink-0")}
          style={{
            maskImage: DIP,
            WebkitMaskImage: DIP,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
      <div
        className={cn(
          tabClass,
          "background-texture rounded-2xl rounded-tl-none p-1",
        )}
      >
        <div className={cn(body, "rounded-xl px-5 py-4 md:px-6")}>
          {children}
        </div>
        {footer && (
          <div
            className={cn(
              FILED_LABEL,
              "flex flex-wrap items-center justify-between gap-2 px-4 pt-1.5 pb-1",
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
