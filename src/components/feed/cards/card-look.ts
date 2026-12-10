import type { CSSProperties } from "react";
import {
  coverFilterValue,
  filterUrl,
  isCoverFilter,
} from "@/components/image-filters/presets";
import { normalizeCover } from "@/features/documents/document-read";
import type { FeedCardType } from "@/features/documents/to-bento-item";
import type { DocumentCard } from "@/types/api.types";
import { typeKey } from "./card-theme";
import { surfaceOf } from "./shell";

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
  return {
    textures: look.textures,
    imageStyle,
    /** A card filter wins ("none" means real colors); else the cover's; else the model's duotone, if any. */
    filter: (fallbackId?: string) =>
      fallbackId && look.filter === "none" && !isCoverFilter(card.filter)
        ? filterUrl(fallbackId)
        : coverFilterValue(look.filter),
  };
}

/** The duotone a model paints the image with when nobody picked a filter. */
export function modelDuotone(
  model: FeedCardType,
  doc: Pick<DocumentCard, "id" | "typeName">,
): string | undefined {
  if (model === "cover" || model === "stamp")
    return `duo-${surfaceOf(doc.id).id}`;
  if (model === "backdrop" || model === "vertical")
    return `duo-${typeKey(doc.typeName)}`;
  return undefined;
}
