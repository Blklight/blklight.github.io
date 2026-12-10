"use client";

import { useTranslations } from "next-intl";
import { ImageTextures } from "@/components/image-filters/image-textures";
import { cn } from "@/lib/utils";
import { cardLook } from "../card-look";
import { typeKey, typeTheme } from "../card-theme";
import { CardMeta, CardTags, CardTitle, cardFont, FitText } from "../parts";
import { type CardProps, Shell, tall } from "../shell";

function TypeBadge({ type, className }: { type: string; className?: string }) {
  const tk = useTranslations("kinds");
  return (
    <span
      className={cn(
        "relative z-20 inline-flex h-7 items-center rounded-md px-2 text-sm font-semibold",
        typeTheme(type).solid,
        className,
      )}
    >
      {tk(`${typeKey(type)}.label`)}
    </span>
  );
}

function CardCover({ data, className }: CardProps & { className?: string }) {
  if (!data.coverImageUrl) return null;
  const look = cardLook(data.style);
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
      <img
        src={data.coverImageUrl}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn("object-cover", className)}
        style={{
          ...look.imageStyle,
          filter: look.filter(`duo-${typeKey(data.typeName)}`),
        }}
      />
      <ImageTextures textures={look.textures} />
    </>
  );
}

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
            className={cn(
              "text-2xl leading-snug",
              tall(size) ? "line-clamp-4" : "line-clamp-2",
              cardFont(data),
            )}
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
          <CardTags doc={data} className="mt-3 text-light/80" />
          <CardMeta doc={data} className="mt-3" muted="text-light/70" />
        </div>
      </div>
    </Shell>
  );
}

/** Type-washed paper with a tab on the top edge, cover framed below the text. */
export function VerticalCard(props: CardProps) {
  const { data, size } = props;
  const theme = typeTheme(data.typeName);
  return (
    <Shell
      card="vertical"
      shape={{ kind: "round" }}
      className={cn(
        "rounded-md border border-foreground/80 shadow-md background-texture",
        theme.wash,
      )}
    >
      <div className="flex h-full flex-col p-4">
        <TypeBadge type={data.typeName} className="self-start rounded-sm" />
        <CardTitle
          doc={data}
          className={cn(
            "mt-3 text-2xl leading-tight line-clamp-2",
            cardFont(data),
          )}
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
        <div className="relative mt-3 min-h-0 flex-1 overflow-hidden rounded-md shadow-md">
          <CardCover {...props} className="absolute inset-0 size-full" />
        </div>
        <CardMeta doc={data} className="mt-3" muted="text-foreground/70" />
      </div>
    </Shell>
  );
}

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
          fit
          className={cn(
            "mt-3 text-2xl leading-tight line-clamp-3",
            cardFont(data),
          )}
        />
        {data.abstract && (
          <FitText
            className={cn(
              "mt-2 text-sm text-foreground/75",
              tall(size) ? "line-clamp-6" : "line-clamp-2",
              cardFont(data),
            )}
          >
            {data.abstract}
          </FitText>
        )}
        <CardTags doc={data} className={cn("mt-3 shrink-0", theme.text)} />
        <CardMeta
          doc={data}
          className="mt-auto shrink-0 pt-3"
          muted="text-foreground/70"
        />
      </div>
    </Shell>
  );
}
