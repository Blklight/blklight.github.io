"use client";

import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell, tall } from "../shell";
import { CardCover } from "./allnew-parts";

/**
 * Pôster: the cover fills the card in the type's duotone (or the author's
 * look); a fade only at the foot keeps the byline legible. The title sits
 * on uncolored ink markers.
 */
export function CoverCard(props: CardProps) {
  const { data, size } = props;
  return (
    <Shell card="cover" className="rounded-4xl bg-dark text-light shadow-md">
      <CardCover
        {...props}
        className="absolute inset-0 size-full transition-transform duration-500 ease-out group-hover/card:scale-110 motion-reduce:transition-none"
      />
      <TypeTab type={data.typeName} tone="paper" inset />
      <div
        className={cn(
          "relative flex h-full flex-col justify-end bg-linear-to-b from-transparent from-40% to-black/90 p-4 pt-14",
          tall(size) && "min-h-125",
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
