"use client";

import { cn } from "@/lib/utils";
import { typeTheme } from "../card-theme";
import { CARD_TITLE, CardMeta, CardTitle, cardFont } from "../parts";
import { type CardProps, Shell, tall } from "../shell";
import { CardCover, TypeBadge } from "./allnew-parts";

/** Cover fills the card; title and abstract sit on ink markers over a dark fade. */
export function BackdropCard(props: CardProps) {
  const { data, size } = props;
  const theme = typeTheme(data.typeName);
  return (
    <Shell
      card="backdrop"
      shape={{ kind: "round" }}
      className="rounded-md bg-dark text-light shadow-md"
    >
      <CardCover
        {...props}
        className="absolute inset-0 size-full transition-transform duration-500 ease-out group-hover/card:scale-110 motion-reduce:transition-none"
      />
      <div className="relative flex h-full flex-col bg-linear-to-b from-transparent from-40% to-black/90 p-4">
        <TypeBadge type={data.typeName} className="self-start" />
        <div className="mt-auto">
          <CardTitle
            doc={data}
            className={cn("leading-snug", CARD_TITLE, cardFont(data))}
          >
            <span
              className={cn("box-decoration-clone bg-dark px-1", theme.onDark)}
            >
              {data.title}
            </span>
          </CardTitle>
          {data.abstract && tall(size) && (
            <p className={cn("mt-2 line-clamp-3 text-sm", cardFont(data))}>
              <span className="box-decoration-clone bg-dark px-1 py-0.5 leading-6">
                {data.abstract}
              </span>
            </p>
          )}
          <CardMeta doc={data} className="mt-3" muted="text-light/70" />
        </div>
      </div>
    </Shell>
  );
}
