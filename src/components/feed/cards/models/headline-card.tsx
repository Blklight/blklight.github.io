"use client";

import { cn } from "@/lib/utils";
import { CARD_TITLE, CardMeta, CardTitle, cardFont, TypeTab } from "../parts";
import { type CardProps, Shell, surfaceOf } from "../shell";

export function HeadlineCard({ data, size }: CardProps) {
  const surface = surfaceOf(data.id);
  return (
    <Shell
      card="headline"
      hover="misreg"
      shape={{ kind: "pill" }}
      className="bg-dark text-light dark:bg-card"
    >
      <TypeTab type={data.typeName} tone="paper" inset />
      <div className="h-full flex flex-col p-4 pt-14">
        <CardTitle
          doc={data}
          className={cn(
            "font-black tracking-tight leading-[0.95]",
            cardFont(data),
            CARD_TITLE,
            surface.onDark,
          )}
        />
        {data.abstract && size !== "1x1" && (
          <p
            className={cn(
              "mt-4 text-sm text-light/70 line-clamp-3 max-w-prose",
              cardFont(data),
            )}
          >
            {data.abstract}
          </p>
        )}
        <CardMeta
          doc={data}
          className="mt-auto shrink-0 pt-4"
          muted="text-light/60"
        />
      </div>
    </Shell>
  );
}
