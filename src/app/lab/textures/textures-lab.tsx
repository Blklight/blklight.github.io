"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { COVER_FILTERS, filterUrl } from "@/components/image-filters/presets";
import {
  PRINT_TEXTURES,
  PrintTextureDefs,
  textureUrl,
} from "@/components/image-filters/print-textures";
import { cn } from "@/lib/utils";
import { IMAGES } from "../filters/filters-lab";

const INKS = ["none", ...COVER_FILTERS] as const;
const WIDTHS = { card: "max-w-72", cover: "max-w-none" } as const;

export function TexturesLab() {
  const t = useTranslations("imageFilters");
  const [image, setImage] = useState(IMAGES[0]);
  const [ink, setInk] = useState<(typeof INKS)[number]>("duo-sepia");
  const [width, setWidth] = useState<keyof typeof WIDTHS>("cover");
  const color = ink === "none" ? "" : ` ${filterUrl(ink)}`;

  return (
    <>
      <PrintTextureDefs />
      <div className="sticky top-0 z-10 -mx-6 mb-10 flex flex-wrap items-center gap-4 border-b bg-background/95 px-6 py-3 backdrop-blur">
        <div className="flex gap-2">
          {IMAGES.map((src) => (
            <button
              key={src}
              type="button"
              aria-pressed={image === src}
              onClick={() => setImage(src)}
              className={cn(
                "size-12 overflow-hidden border-2 opacity-50",
                image === src && "border-foreground opacity-100",
              )}
            >
              {/* biome-ignore lint/performance/noImgElement: thumbnail */}
              <img src={src} alt={src} className="size-full object-cover" />
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-mono text-xs uppercase">
          Tinta
          <select
            value={ink}
            onChange={(event) =>
              setInk(event.target.value as (typeof INKS)[number])
            }
            className="h-9 border bg-background px-2 normal-case"
          >
            {INKS.map((id) => (
              <option key={id} value={id}>
                {id === "none" ? "Preto e branco" : t(id)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-1 font-mono text-xs uppercase">
          {(Object.keys(WIDTHS) as (keyof typeof WIDTHS)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={width === key}
              onClick={() => setWidth(key)}
              className={cn(
                "h-9 border px-3",
                width === key && "bg-foreground text-background",
              )}
            >
              {key === "card" ? "Largura de card" : "Largura de capa"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "grid gap-8",
          width === "card" ? "grid-cols-2 md:grid-cols-4" : "md:grid-cols-2",
        )}
      >
        <figure>
          {/* biome-ignore lint/performance/noImgElement: arbitrary hosts */}
          <img
            src={image}
            alt=""
            className={cn("aspect-[4/3] w-full object-cover", WIDTHS[width])}
            style={{ filter: color.trim() || undefined }}
          />
          <figcaption className="mt-2 font-mono text-xs uppercase">
            Só a tinta
          </figcaption>
        </figure>
        {PRINT_TEXTURES.map((texture) => (
          <figure key={texture.id}>
            {/* biome-ignore lint/performance/noImgElement: arbitrary hosts */}
            <img
              src={image}
              alt=""
              className={cn("aspect-[4/3] w-full object-cover", WIDTHS[width])}
              style={{ filter: `${textureUrl(texture.id)}${color}` }}
            />
            <figcaption className="mt-2 font-mono text-xs">
              <span className="block font-semibold uppercase">
                {texture.name}
              </span>
              <span className="text-muted-foreground">{texture.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
