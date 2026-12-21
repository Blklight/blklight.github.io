"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { PlateImage } from "./project-types";

const CONTROL =
  "grid size-11 cursor-pointer place-items-center border border-light/40 text-light hover:bg-light hover:text-dark focus-visible:outline-2 focus-visible:outline-light disabled:pointer-events-none disabled:opacity-30";

/** One image at a time, as large as the screen allows, with the others a key away. */
function Lightbox({
  images,
  index,
  onIndex,
}: {
  images: PlateImage[];
  index: number | null;
  onIndex: (index: number | null) => void;
}) {
  const t = useTranslations("project");
  const image = index === null ? undefined : images[index];
  const go = (to: number) => {
    if (to >= 0 && to < images.length) onIndex(to);
  };
  return (
    <Dialog
      open={image !== undefined}
      onOpenChange={(open) => !open && onIndex(null)}
    >
      <DialogPortal>
        <DialogOverlay className="z-[120] bg-dark/95 supports-backdrop-filter:backdrop-blur-none" />
        <DialogPrimitive.Popup
          aria-label={image?.alt}
          onKeyDown={(event) => {
            if (index === null) return;
            if (event.key === "ArrowRight") go(index + 1);
            if (event.key === "ArrowLeft") go(index - 1);
          }}
          className="fixed inset-0 z-[120] grid grid-rows-[auto_minmax(0,1fr)_auto] gap-3 p-3 text-light outline-none duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 md:p-6"
        >
          <div className="flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest">
            <span className="tabular-nums">
              {index !== null && `${index + 1} / ${images.length}`}
            </span>
            <DialogPrimitive.Close className={CONTROL} aria-label={t("close")}>
              <X aria-hidden className="size-5" />
            </DialogPrimitive.Close>
          </div>
          {image && (
            // biome-ignore lint/performance/noImgElement: the author's own address, from any host
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              className="size-full animate-in fade-in object-contain duration-200 motion-reduce:animate-none"
            />
          )}
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              aria-label={t("previous")}
              disabled={!index}
              onClick={() => index !== null && go(index - 1)}
              className={CONTROL}
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <p className="min-w-0 text-center text-sm">{image?.caption}</p>
            <button
              type="button"
              aria-label={t("next")}
              disabled={index === null || index === images.length - 1}
              onClick={() => index !== null && go(index + 1)}
              className={CONTROL}
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}

/**
 * Images of a plate. One goes across the page; two or three share a ruled grid; a strip lines them up to be dragged
 * sideways, none hidden. Any of them opens large.
 */
export function PlateGallery({
  images,
  layout,
  ratio = "16 / 10",
}: {
  images: PlateImage[];
  layout: "wide" | "2" | "3" | "strip";
  /** The frame every image fills in a grid. */
  ratio?: string;
}) {
  const t = useTranslations("project");
  const [open, setOpen] = useState<number | null>(null);

  const thumb = (image: PlateImage, i: number, className?: string) => (
    <button
      type="button"
      aria-label={t("enlarge", { alt: image.alt })}
      onClick={() => setOpen(i)}
      className={cn(
        "group/image block size-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        className,
      )}
    >
      {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
      <img
        src={image.src}
        alt=""
        loading="lazy"
        className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover/image:scale-[1.02] motion-reduce:transition-none"
      />
    </button>
  );

  const caption = (image: PlateImage) =>
    image.caption && (
      <figcaption className="px-1 pt-2 font-mono text-xs leading-relaxed">
        {image.caption}
      </figcaption>
    );

  return (
    <>
      {layout === "strip" ? (
        <ul
          // biome-ignore lint/a11y/noNoninteractiveTabindex: lets the keyboard scroll the strip
          tabIndex={0}
          aria-label={t("strip")}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-foreground md:-mx-8 md:scroll-px-8 md:px-8"
        >
          {images.map((image, i) => (
            <li key={image.src} className="shrink-0 snap-start">
              <figure>
                <div
                  className="h-[min(65svh,36rem)] border border-foreground"
                  style={{ aspectRatio: ratio }}
                >
                  {thumb(image, i)}
                </div>
                {caption(image)}
              </figure>
            </li>
          ))}
        </ul>
      ) : layout === "wide" ? (
        images.map((image, i) => (
          <figure key={image.src} className="-mx-4 md:-mx-8">
            <div className="border-foreground border-y">{thumb(image, i)}</div>
            <div className="px-4 md:px-8">{caption(image)}</div>
          </figure>
        ))
      ) : (
        <ul
          className={cn(
            // Lines drawn by each cell, so a row left short shows paper, not a black hole.
            "grid border-foreground border-t border-l",
            layout === "3" ? "sm:grid-cols-3" : "sm:grid-cols-2",
          )}
        >
          {images.map((image, i) => (
            <li key={image.src} className="border-foreground border-r border-b">
              <figure>
                <div style={{ aspectRatio: ratio }}>{thumb(image, i)}</div>
                {image.caption && (
                  <div className="border-foreground border-t px-2 pb-2">
                    {caption(image)}
                  </div>
                )}
              </figure>
            </li>
          ))}
        </ul>
      )}
      <Lightbox images={images} index={open} onIndex={setOpen} />
    </>
  );
}
