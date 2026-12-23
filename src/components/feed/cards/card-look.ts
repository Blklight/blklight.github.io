import type { CSSProperties } from "react";
import { focal } from "@/components/document/cover-image";
import {
  coverFilterValue,
  filterUrl,
  isCoverFilter,
} from "@/components/image-filters/presets";
import { printInk } from "@/components/image-filters/print/ids";
import { normalizeCover } from "@/features/documents/document-read";
import type { FeedCardType } from "@/features/documents/to-bento-item";
import type { DocumentCard } from "@/types/api.types";
import { typeKey } from "./card-theme";

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

const defined = (record: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(record).filter(([, v]) => v != null));

/** Card look: the author's card settings over the cover's; empty fields inherit. */
export function cardLook(style: DocumentCard["style"]) {
  const card = asRecord(style?.cardSettings);
  const look = normalizeCover({
    ...asRecord(style?.coverSettings),
    ...defined(card),
  });
  const imageStyle: CSSProperties = {
    objectPosition: look.position,
    transform: (look.zoom ?? 1) > 1 ? `scale(${look.zoom})` : undefined,
    transformOrigin: look.position,
  };
  const usesModel = (fallbackId?: string) =>
    !!fallbackId && look.filter === "none" && !isCoverFilter(card.filter);
  return {
    textures: look.textures,
    imageStyle,
    /** A card filter wins ("none" means real colors); else the cover's; else the model's duotone, if any. */
    filter: (fallbackId?: string) =>
      usesModel(fallbackId)
        ? filterUrl(fallbackId as string)
        : coverFilterValue(look.filter),
    /** PrintLayer props when a print texture is set, inked like `filter`. */
    print: (src: string, fallbackId?: string) =>
      look.print && look.print !== "none"
        ? {
            src,
            texture: look.print,
            overlay: look.printOverlay !== false,
            zoom: look.zoom,
            ...printInk(usesModel(fallbackId) ? fallbackId : look.filter),
            ...focal(look.position),
          }
        : null,
  };
}

/** The duotone a model paints the image with when nobody picked a filter. */
export function modelDuotone(
  model: FeedCardType,
  doc: Pick<DocumentCard, "id" | "typeName">,
): string | undefined {
  if (["cover", "vertical", "pasta", "linhas"].includes(model))
    return `duo-${typeKey(doc.typeName)}`;
  return undefined;
}
