import type { ReactNode } from "react";
import { FooterBlklight } from "@/components/document/footer-presets";
import { HeaderBlklight } from "@/components/document/header-presets";
import {
  BLKLIGHT_FOOTER_LINES,
  BLKLIGHT_HEADER_LINES,
} from "@/features/documents/design/blklight-letterhead";
import {
  type LetterheadTextContext,
  resolveLetterheadLines,
} from "@/features/documents/design/letterhead-text";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";

const NO_TEXTURE = { type: "none", opacity: 0 };
export const PAPER_GRAINS = ["background-texture", "texture-item"];

/**
 * The platform's own paper, with the default header and footer: what every
 * sheet in the folder is printed on. An open document uses its author's design
 * instead (`components/document/document-paper`). Pass
 * contentClassName="p-8 md:p-10" for the same spacing as that one.
 */
export function BlklightPaper({
  context,
  className,
  contentClassName,
  as,
  stickerLeft,
  stickerRight,
  children,
}: {
  context: LetterheadTextContext;
  className?: string;
  contentClassName?: string;
  as?: "div" | "article";
  /** Stuck over the header's ends; its text keeps clear of them. */
  stickerLeft?: ReactNode;
  stickerRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PaperSurface
      as={as}
      paperColors={null}
      paperTexture={NO_TEXTURE}
      textureStyle={{}}
      grains={PAPER_GRAINS}
      className={cn("text-foreground dark:border-foreground/15", className)}
      contentClassName={cn("flex h-full flex-col", contentClassName)}
    >
      <div className="relative mb-4">
        <HeaderBlklight
          lines={resolveLetterheadLines(BLKLIGHT_HEADER_LINES, context)}
          className={stickerLeft || stickerRight ? "px-24!" : ""}
        />
        {stickerLeft && (
          <div className="absolute inset-y-0 -left-3 flex items-center">
            {stickerLeft}
          </div>
        )}
        {stickerRight && (
          <div className="absolute inset-y-0 -right-3 flex items-center">
            {stickerRight}
          </div>
        )}
      </div>
      {children}
      <div className="mt-auto pt-4">
        <FooterBlklight
          lines={resolveLetterheadLines(BLKLIGHT_FOOTER_LINES, context)}
        />
      </div>
    </PaperSurface>
  );
}
