"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Android } from "@/components/ui/android";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Iphone } from "@/components/ui/iphone";
import { Safari } from "@/components/ui/safari";
import { cn } from "@/lib/utils";
import type { PlateFrame, PlateImage } from "./project-types";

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

/** A screenshot drawn inside its device; the plain image without one. */
function Framed({ image, frame }: { image: PlateImage; frame: PlateFrame }) {
  if (frame === "browser")
    return <Safari imageSrc={image.src} url={image.url} className="block" />;
  if (frame === "iphone") return <Iphone src={image.src} className="block" />;
  if (frame === "android")
    return <Android src={image.src} className="block h-auto w-full" />;
  return (
    // biome-ignore lint/performance/noImgElement: the author's own address, from any host
    <img
      src={image.src}
      alt=""
      loading="lazy"
      className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover/image:scale-[1.02] motion-reduce:transition-none"
    />
  );
}

const PHONE = "mx-auto w-full max-w-64";

/** Where the carousel stands, for the counter under it. */
function useSlide(api: CarouselApi | undefined) {
  const [slide, setSlide] = useState(0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => {
      setSlide(api.selectedScrollSnap());
      setCount(api.scrollSnapList().length);
    };
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);
  return { slide, count };
}

const STEP =
  "static size-11 translate-none rounded-none border-foreground sm:size-9";

/**
 * Images of a plate. One goes across the page; two or three share a ruled grid; a carousel steps through a series
 * with its buttons. Screenshots can sit in a browser or a phone. Any image opens large.
 */
export function PlateGallery({
  images,
  layout,
  ratio = "16 / 10",
  frame = "none",
}: {
  images: PlateImage[];
  layout: "wide" | "2" | "3" | "carousel";
  /** The frame every unframed image fills. */
  ratio?: string;
  frame?: PlateFrame;
}) {
  const t = useTranslations("project");
  const [open, setOpen] = useState<number | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const { slide, count } = useSlide(api);
  const phone = frame === "iphone" || frame === "android";

  const thumb = (image: PlateImage, i: number) => (
    <button
      type="button"
      aria-label={t("enlarge", { alt: image.alt })}
      onClick={() => setOpen(i)}
      className={cn(
        "group/image block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
        frame === "none" ? "size-full overflow-hidden" : phone && PHONE,
      )}
    >
      <Framed image={image} frame={frame} />
    </button>
  );

  const caption = (image: PlateImage) =>
    image.caption && (
      <figcaption
        className={cn(
          "px-1 pt-2 font-mono text-xs leading-relaxed",
          phone && "text-center",
        )}
      >
        {image.caption}
      </figcaption>
    );

  // Unframed images fill the gallery's ratio; a frame brings its own.
  const box = (image: PlateImage, i: number) =>
    frame === "none" ? (
      <div style={{ aspectRatio: ratio }}>{thumb(image, i)}</div>
    ) : (
      <div className="p-4 md:p-6">{thumb(image, i)}</div>
    );

  return (
    <>
      {layout === "carousel" ? (
        <Carousel
          setApi={setApi}
          opts={{ align: "start" }}
          aria-label={t("carousel")}
        >
          <CarouselContent>
            {images.map((image, i) => (
              <CarouselItem
                key={image.src}
                aria-label={t("slide", { n: i + 1, total: images.length })}
                className={
                  phone
                    ? "basis-1/2 sm:basis-1/3 lg:basis-1/4"
                    : "basis-[85%] sm:basis-1/2 lg:basis-1/3"
                }
              >
                <figure>
                  <div
                    className={cn(
                      frame === "none" && "border border-foreground",
                    )}
                  >
                    {frame === "none" ? box(image, i) : thumb(image, i)}
                  </div>
                  {caption(image)}
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="font-mono text-xs tabular-nums tracking-widest">
              {count > 0 && `${slide + 1} / ${count}`}
            </span>
            <div className="flex gap-2">
              <CarouselPrevious aria-label={t("previous")} className={STEP} />
              <CarouselNext aria-label={t("next")} className={STEP} />
            </div>
          </div>
        </Carousel>
      ) : layout === "wide" ? (
        images.map((image, i) =>
          frame === "none" ? (
            <figure key={image.src} className="-mx-4 md:-mx-8">
              <div className="border-foreground border-y">
                {thumb(image, i)}
              </div>
              <div className="px-4 md:px-8">{caption(image)}</div>
            </figure>
          ) : (
            <figure
              key={image.src}
              className={cn("mx-auto", phone ? "max-w-sm" : "max-w-6xl")}
            >
              {thumb(image, i)}
              {caption(image)}
            </figure>
          ),
        )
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
                {box(image, i)}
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
