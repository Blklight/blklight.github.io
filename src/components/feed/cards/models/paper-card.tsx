"use client";

import type { Corner } from "@/components/ui/chamfer-utils";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { derivePaperDesign } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, TypeTab } from "../parts";
import {
  type CardProps,
  chamferRoom,
  pick,
  type Shape,
  Shell,
  tabCorners,
  tall,
} from "../shell";

/** The author's paper: color, texture, and typeface carried into the feed. */
export function PaperCard({ data, size }: CardProps) {
  const design = derivePaperDesign(
    data.style ?? { typography: "sans", paperStyle: null, paperTexture: null },
  );
  const shape: Shape = {
    kind: "fillet",
    corners: pick(data.id, [["tr"], ["br"]] as Corner[][]),
    big: tall(size),
  };
  return (
    <Shell card="paper" shape={shape} hover="misreg">
      <PaperSurface
        paperColors={design.paperColors}
        paperTexture={design.paperTexture}
        textureStyle={design.textureStyle}
        className="h-full border-0"
        contentClassName="h-full"
      >
        <TypeTab type={data.typeName} corners={tabCorners(shape)} inset />
        <div
          className={cn(
            "h-full flex flex-col p-4",
            chamferRoom(shape),
            "pt-14",
          )}
          style={{ color: design.paperColors?.text ?? undefined }}
        >
          <CardTitle
            doc={data}
            className={cn("leading-[1.1]", CARD_TITLE, design.fontClass)}
          />
          {data.abstract && (
            <p
              className={cn(
                "mt-3 text-sm leading-relaxed",
                tall(size) ? "line-clamp-8" : "line-clamp-2",
                design.fontClass,
              )}
            >
              {data.abstract}
            </p>
          )}
          <div
            className="mt-auto pt-3 border-t"
            style={{ borderColor: design.paperColors?.border ?? undefined }}
          >
            <CardMeta doc={data} />
          </div>
        </div>
      </PaperSurface>
    </Shell>
  );
}
