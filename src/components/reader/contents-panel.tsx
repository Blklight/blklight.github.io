import type { ReactNode } from "react";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";

// Pressed into the paper: a dark edge above the strokes, a light one below (inherited by the outline's rows).
const ENGRAVED =
  "[text-shadow:0_-1px_0_rgb(0_0_0/0.22),0_1px_0_rgb(255_255_255/0.9)] dark:[text-shadow:0_-1px_0_rgb(0_0_0/0.85),0_1px_0_rgb(255_255_255/0.08)]";

/**
 * The reader's outline set like the dossier index: grained paper, big title,
 * mono meta line, and an engraved plate at the bottom. Wraps the rail or hook.
 */
export function ContentsPanel({
  title,
  meta,
  footer,
  children,
  className,
}: {
  title: string;
  /** Mono line under the title (e.g. "8 seções · 4 min"). */
  meta?: ReactNode;
  /** Engraved plate text. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <PaperSurface
      paperColors={null}
      paperTexture={{ type: "none", opacity: 0 }}
      textureStyle={{}}
      grains={["background-texture"]}
      className={cn(
        "w-full max-w-72 rounded-[0.4rem] border-0 bg-background text-foreground shadow-lg",
        ENGRAVED,
        className,
      )}
      contentClassName="flex max-h-[calc(100vh-7rem)] flex-col"
    >
      <header className="px-5 pt-6 pb-3">
        <p className="text-3xl font-semibold tracking-tight text-foreground/80">
          {title}
        </p>
        {meta && (
          <p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
            {meta}
          </p>
        )}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-2 pb-4 dossier-scroll">
        {children}
      </div>
      {footer && (
        <footer className="mx-3 mb-3 rounded-[0.25rem] bg-foreground/5 px-3 py-2 text-center font-mono text-[0.6rem] uppercase tracking-[0.22em] text-foreground/45 shadow-[inset_0_1px_2px_rgb(0_0_0/0.18),inset_0_-1px_0_rgb(255_255_255/0.5)] dark:shadow-[inset_0_1px_2px_rgb(0_0_0/0.6)]">
          {footer}
        </footer>
      )}
    </PaperSurface>
  );
}
