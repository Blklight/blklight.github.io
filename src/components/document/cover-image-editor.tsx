"use client";

import { ImageIcon, Settings2, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { ImageTexture } from "@/components/image-filters/image-textures";
import type { CoverFilter } from "@/components/image-filters/presets";
import type { PrintTexture } from "@/components/image-filters/print/ids";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  type CoverAspect,
  type CoverHoverBehavior,
  CoverImage,
} from "./cover-image";
import type { PaperColors } from "./types";

// ── Cover image settings ──
export interface CoverImageSettings {
  position: string;
  borderRadius: number;
  height: number; // px — min 120, max 600
  filter: CoverFilter;
  filterHoverBehavior: CoverHoverBehavior;
  textures?: ImageTexture[];
  print?: PrintTexture | "none";
  /** Print over the (filtered) image; false prints the whole image in ink. */
  printOverlay?: boolean;
  zoom?: number;
  aspect?: CoverAspect | null;
  alt?: string;
  credit?: string;
}

export type { CoverFilter };

export const DEFAULT_COVER_SETTINGS: CoverImageSettings = {
  position: "center",
  borderRadius: 0,
  height: 280,
  filter: "none",
  filterHoverBehavior: "none",
};

// ── Cover on the paper ──
export function CoverImageEditor({
  coverImage,
  onCoverChange,
  onCoverRemove,
  onEdit,
  editing = false,
  settings,
  paperColors,
}: {
  coverImage: string | null;
  onCoverChange: () => void;
  onCoverRemove: () => void;
  /** Opens the cover panels; the gear button is hidden without it. */
  onEdit?: () => void;
  /** The cover panels are open: keep the outline and the buttons visible. */
  editing?: boolean;
  settings: CoverImageSettings;
  paperColors: PaperColors | null;
}) {
  const t = useTranslations("coverEditor");
  const [isHovering, setIsHovering] = useState(false);

  if (!coverImage) {
    return (
      <button
        type="button"
        onClick={onCoverChange}
        className="w-full h-24 border-2 border-dashed transition-colors flex items-center justify-center gap-3 group hover:border-muted-foreground"
        style={{
          borderColor: paperColors?.border || undefined,
          color: paperColors?.muted || undefined,
        }}
      >
        <div className="w-8 h-8 border border-current flex items-center justify-center rounded">
          <ImageIcon className="w-4 h-4" />
        </div>
        <span className="font-mono text-xs uppercase tracking-wider">
          {t("addCover")}
        </span>
      </button>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <CoverImage
        src={coverImage}
        cover={settings}
        fallbackAlt={t("coverAlt")}
        className={cn(
          "border transition-colors duration-300",
          editing && "outline-2 outline-offset-4 outline-solid outline-current",
        )}
        style={{ borderColor: paperColors?.border || undefined }}
      />

      <AnimatePresence>
        {(isHovering || editing) && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-2 right-2 flex items-center gap-1.5 z-10"
          >
            <Button
              variant="outline"
              size="icon"
              onClick={onCoverChange}
              className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm"
              title={t("swap")}
            >
              <Upload className="w-3.5 h-3.5" />
            </Button>
            {onEdit && (
              <Button
                variant="outline"
                size="icon"
                onClick={onEdit}
                aria-pressed={editing}
                className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm"
                title={t("edit")}
              >
                <Settings2 className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={onCoverRemove}
              className="h-7 w-7 bg-background/90 backdrop-blur-sm border-border/60 shadow-sm text-destructive hover:text-destructive"
              title={t("remove")}
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { CoverLookPanel } from "./cover-look-panel";
export { CoverFramePanel } from "./cover-panels";
