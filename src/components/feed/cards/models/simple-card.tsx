"use client";

import { cn } from "@/lib/utils";
import { typeTheme } from "../card-theme";
import { CARD_TITLE, CardMeta, CardTitle, cardFont } from "../parts";
import { type CardProps, Shell, tall } from "../shell";
import { TypeBadge } from "./allnew-parts";

/** Text only: a thick type rule on the left edge, rounded on the right. */
export function SimpleCard({ data, size }: CardProps) {
  const theme = typeTheme(data.typeName);
  return (
    <Shell
      card="simple"
      shape={{ kind: "flat" }}
      className="rounded-none rounded-r-md border-0 bg-card text-card-foreground background-texture"
    >
      <span
        aria-hidden
        className={cn("absolute inset-y-0 left-0 w-2", theme.solid)}
      />
      <div className="flex h-full flex-col border border-l-0 border-foreground/20 p-4 pl-6">
        <TypeBadge type={data.typeName} className="self-start" />
        <CardTitle
          doc={data}
          className={cn("mt-3 leading-tight", CARD_TITLE, cardFont(data))}
        />
        {data.abstract && (
          <p
            className={cn(
              "mt-2 text-sm text-foreground/75",
              tall(size) ? "line-clamp-6" : "line-clamp-2",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <CardMeta
          doc={data}
          className="mt-auto shrink-0 pt-3"
          muted="text-foreground/70"
        />
      </div>
    </Shell>
  );
}
