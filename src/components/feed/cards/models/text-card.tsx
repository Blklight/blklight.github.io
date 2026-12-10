"use client";

import { DitherSpotlight } from "@/components/onboarding/dither-spotlight";
import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell, surfaceOf } from "../shell";

/** Flat and plain: a pale surface, a heavy rule, the dither on hover. */
export function TextCard({ data }: CardProps) {
  const surface = surfaceOf(data.id);
  return (
    <Shell
      card="text"
      className={cn(
        "border-2 border-foreground",
        surface.wash,
        "book:mix-blend-multiply",
      )}
    >
      <DitherSpotlight
        radius={130}
        className={cn(surface.dot, "opacity-100 dark:opacity-30")}
      />
      <TypeTab
        type={data.typeName}
        tone="auto"
        className="rounded-0! rounded-br-3xl"
      />
      <div className="relative h-full flex flex-col p-4 pt-8 pointer-events-none [&_a]:pointer-events-auto">
        <CardTitle
          doc={data}
          className={cn("leading-tight", CARD_TITLE, cardFont(data))}
        />
        {data.abstract && (
          <p
            className={cn(
              "mt-2 text-sm text-foreground/75 line-clamp-3",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <CardMeta
          doc={data}
          className="mt-auto pt-4"
          muted="text-foreground/75"
        />
      </div>
    </Shell>
  );
}
