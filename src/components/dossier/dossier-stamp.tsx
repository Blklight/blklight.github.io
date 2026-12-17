import { FoilSticker } from "@/components/stamps/org-stamps";
import type { Stamp } from "@/features/dossier/types";
import { cn } from "@/lib/utils";

/** Foil per tone; read keeps the holographic rainbow. */
const TINT: Record<Stamp["tone"], string | undefined> = {
  ok: "#8fd3a6",
  warn: "#f2b64c",
  danger: "#f08a76",
  neutral: "#c3dcf2",
  read: undefined,
};

/** A document's mark as a foil sticker, one word per line. */
export function DossierStamp({
  stamp,
  foot,
  rotate = -6,
  className,
}: {
  stamp: Stamp;
  /** Small text along the bottom edge (e.g. the document's number). */
  foot?: string;
  rotate?: number;
  className?: string;
}) {
  return (
    <FoilSticker
      label={stamp.label}
      top="Blklight"
      lines={stamp.label.split(" ")}
      bottom={foot}
      tint={TINT[stamp.tone]}
      rotate={rotate}
      className={cn("w-24 shrink-0", className)}
    />
  );
}
