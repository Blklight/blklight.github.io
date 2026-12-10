"use client";

import { cn } from "@/lib/utils";
import { typeTheme } from "../card-theme";
import { CARD_TITLE, CardMeta, CardTitle, cardFont } from "../parts";
import { type CardProps, Shell, tall } from "../shell";
import { CardCover, TypeBadge } from "./allnew-parts";

/** Type-washed paper with a tab on the top edge, cover framed below the text. */
export function VerticalCard(props: CardProps) {
  const { data, size } = props;
  const theme = typeTheme(data.typeName);
  return (
    <Shell
      card="vertical"
      className={cn(
        "rounded-md border border-foreground/80 shadow-md background-texture",
        theme.wash,
      )}
    >
      <div className="flex h-full flex-col p-4">
        <TypeBadge type={data.typeName} className="self-start rounded-sm" />
        <CardTitle
          doc={data}
          className={cn("mt-3 leading-tight", CARD_TITLE, cardFont(data))}
        />
        {data.abstract && (
          <p
            className={cn(
              "mt-1 text-sm text-foreground/75",
              tall(size) ? "line-clamp-3" : "line-clamp-1",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <div className="relative mt-3 min-h-62 max-h-80 flex-1 overflow-hidden rounded-md shadow-md">
          <CardCover {...props} className="absolute inset-0 size-full" />
        </div>
        <CardMeta
          doc={data}
          className="mt-auto pt-3"
          muted="text-foreground/70"
        />
      </div>
    </Shell>
  );
}
