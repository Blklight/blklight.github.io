"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import {
  CANDIDATE_FILTERS,
  COVER_FILTERS,
  filterUrl,
  IMAGE_FILTERS,
  type ImageFilter,
} from "@/components/image-filters/presets";
import { cn } from "@/lib/utils";

const IMAGES = [
  "https://i.imgur.com/yb5WVlW.jpg",
  "https://i.imgur.com/YU2M76w.jpg",
  "https://ultimatemercer.com/images/Creative-process-v2-low.jpg",
  "https://i.imgur.com/86Be8nA.png",
  "/blklight-seo.jpg",
  "/badges/holo-bg.jpg",
  "/avatar.png",
];
const byIds = (ids: readonly string[]) =>
  ids.map(
    (id) => IMAGE_FILTERS.find((filter) => filter.id === id) as ImageFilter,
  );
const GROUPS = [
  { title: "Candidatos", filters: byIds(CANDIDATE_FILTERS) },
  { title: "Aprovados", filters: byIds(COVER_FILTERS) },
];

function stops(filter: ImageFilter) {
  const [r, g, b] = [filter.r, filter.g, filter.b].map((table) =>
    table.split(/\s+/).map((value) => Math.round(Number(value) * 255)),
  );
  const colors = r.map((_, i) => `rgb(${r[i]} ${g[i]} ${b[i]})`);
  if (filter.kind !== "discrete") return colors.join(", ");
  const band = 100 / colors.length;
  return colors
    .map((color, i) => `${color} ${i * band}% ${(i + 1) * band}%`)
    .join(", ");
}

function Samples({ images, filter }: { images: string[]; filter?: string }) {
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: `repeat(${images.length}, 1fr)` }}
    >
      {images.map((src) => (
        // biome-ignore lint/performance/noImgElement: filter preview from arbitrary hosts
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          style={{ filter }}
          className="aspect-[4/3] w-full object-cover"
        />
      ))}
    </div>
  );
}

export function FiltersLab() {
  const t = useTranslations("imageFilters");
  const [images, setImages] = useState(IMAGES);
  const [selected, setSelected] = useState(IMAGES.slice(0, 2));
  const [url, setUrl] = useState("");

  const toggle = (src: string) =>
    setSelected((current) =>
      current.includes(src)
        ? current.filter((item) => item !== src)
        : [...current, src],
    );

  const add = (event: FormEvent) => {
    event.preventDefault();
    const src = url.trim();
    if (!/^https:\/\//.test(src) || images.includes(src)) return;
    setImages([...images, src]);
    setSelected([...selected, src]);
    setUrl("");
  };

  return (
    <>
      <div className="sticky top-0 z-10 -mx-6 mb-10 border-b bg-background/95 px-6 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          {images.map((src) => (
            <button
              key={src}
              type="button"
              aria-pressed={selected.includes(src)}
              onClick={() => toggle(src)}
              className={cn(
                "size-14 overflow-hidden border-2 opacity-50 transition-opacity",
                selected.includes(src) && "border-foreground opacity-100",
              )}
            >
              {/* biome-ignore lint/performance/noImgElement: thumbnail */}
              <img src={src} alt={src} className="size-full object-cover" />
            </button>
          ))}
          <form onSubmit={add} className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://… outra imagem"
              aria-label="URL de outra imagem"
              className="h-9 w-64 border bg-background px-2 font-mono text-xs"
            />
            <button
              type="submit"
              className="h-9 border px-3 font-mono text-xs uppercase"
            >
              Adicionar
            </button>
          </form>
        </div>
      </div>
      <figure className="mb-10">
        <Samples images={selected} />
        <figcaption className="mt-2 font-mono text-xs uppercase">
          Original
        </figcaption>
      </figure>
      {GROUPS.map((group) => (
        <section key={group.title} className="mb-12">
          <h2 className="mb-4 font-mono text-sm uppercase tracking-wider">
            {group.title} ({group.filters.length})
          </h2>
          <div className="grid gap-8 md:grid-cols-2">
            {group.filters.map((filter) => (
              <figure key={filter.id}>
                <Samples images={selected} filter={filterUrl(filter.id)} />
                <div
                  className="mt-2 h-2"
                  style={{
                    background: `linear-gradient(to right, ${stops(filter)})`,
                  }}
                />
                <figcaption className="mt-2 font-mono text-xs">
                  <span className="block font-semibold">
                    {t(filter.id as Parameters<typeof t>[0])} · {filter.id}
                  </span>
                  <span className="text-muted-foreground">
                    origem: {filter.source} · {filter.name}
                    {filter.space === "linearRGB" ? " · linearRGB" : ""}
                    {filter.kind === "discrete" ? " · discrete" : ""}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
