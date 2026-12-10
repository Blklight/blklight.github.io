"use client";

import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell, surfaceOf, tall } from "../shell";
import { CardCover } from "./allnew-parts";

// Folder silhouette: a tab on the left, a slanted step, the full-width body.
const FOLDER =
  "polygon(0 0, 42% 0, 50% 2.75rem, 100% 2.75rem, 100% 100%, 0 100%)";

/** File folder: a large cover, a dark folder over its foot with the type on the folder's tab. */
export function PastaCard(props: CardProps) {
  const { data, size } = props;
  const surface = surfaceOf(data.id);
  return (
    <Shell
      card="pasta"
      className={cn("rounded-4xl border-4 border-dark", surface.solid)}
    >
      <div className="flex h-full flex-col">
        <div
          className={cn(
            "relative flex-1 overflow-hidden",
            tall(size) ? "min-h-72" : "min-h-44",
          )}
        >
          <CardCover
            {...props}
            className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div
          className="relative -mt-11 flex flex-col bg-[#1b1b1b] p-4 pt-15 text-light"
          style={{ clipPath: FOLDER }}
        >
          <TypeTab type={data.typeName} tone="paper" inset />
          <CardTitle
            doc={data}
            className={cn(
              "font-medium leading-tight",
              CARD_TITLE,
              cardFont(data),
            )}
          />
          {data.abstract && tall(size) && (
            <p
              className={cn(
                "mt-3 line-clamp-3 text-sm text-light/70",
                cardFont(data),
              )}
            >
              {data.abstract}
            </p>
          )}
          <CardMeta doc={data} className="mt-4" muted="text-light/60" />
        </div>
      </div>
    </Shell>
  );
}
