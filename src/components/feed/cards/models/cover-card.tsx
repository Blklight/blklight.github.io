"use client";

import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell } from "../shell";
import { CardCover } from "./allnew-parts";

// Minimum height as a ratio of the card width (cqw: Shell is a container), so
// the image always gets its own room; content can still grow it. A tall card
// never asks for more than 70% of the screen height (narrow phones). max(100%)
// keeps the box filling a cell that a neighbour stretched.
const POSTER_RATIO: Record<CardProps["size"], string> = {
  "1x1": "min-h-[max(100%,125cqw)]",
  "1x2": "min-h-[max(100%,min(166.67cqw,70svh))]",
  "2x1": "min-h-[max(100%,62.5cqw)]",
  "2x2": "min-h-[max(100%,75cqw)]",
};

/**
 * Pôster: the cover fills the card in the type's duotone (or the author's
 * look); a fade only at the foot keeps the byline legible. The title sits
 * on uncolored ink markers.
 */
export function CoverCard(props: CardProps) {
  const { data, size } = props;
  return (
    <Shell
      card="cover"
      className="rounded-4xl bg-dark text-light shadow-md dark:border dark:border-light/40"
    >
      <CardCover
        {...props}
        className="absolute inset-0 size-full transition-transform duration-500 ease-out group-hover/card:scale-110 motion-reduce:transition-none"
      />
      <TypeTab type={data.typeName} inset />
      <div
        className={cn(
          "relative flex w-full flex-col justify-end bg-linear-to-b from-transparent from-40% to-black/90 p-4 pt-14",
          // Trial: the minimum height follows the width, content can still grow it.
          POSTER_RATIO[size],
        )}
      >
        <CardTitle
          doc={data}
          className={cn("leading-[1.15]", CARD_TITLE, cardFont(data))}
        >
          <span className="box-decoration-clone bg-dark px-1.5 py-0.5">
            {data.title}
          </span>
        </CardTitle>
        {data.abstract && size !== "1x1" && (
          <p className={cn("mt-3 line-clamp-3 text-sm", cardFont(data))}>
            <span className="box-decoration-clone bg-dark px-1.5 py-0.5 leading-6">
              {data.abstract}
            </span>
          </p>
        )}
        <CardMeta doc={data} className="mt-4" muted="text-light/70" />
      </div>
    </Shell>
  );
}
