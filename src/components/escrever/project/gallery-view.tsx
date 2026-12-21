"use client";

import type { NodeViewProps } from "@tiptap/react";
import { ArrowDown, ArrowUp, ImageUp, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { PlateGallery } from "@/components/project/plate-gallery";
import {
  PLATE_FRAMES,
  type PlateFrame,
  type PlateImage,
} from "@/components/project/project-types";
import {
  GALLERY_LAYOUTS,
  type GalleryLayout,
  plateImages,
  safeSrc,
} from "@/features/project/project-read";
import { cn } from "@/lib/utils";
import {
  Action,
  BlockFrame,
  Choice,
  FIELD,
  LABEL,
  leaveBlock,
} from "./block-frame";
import { useImagePicker } from "./use-image-picker";

const RATIOS = ["16 / 10", "4 / 3", "1 / 1", "3 / 4", "1 / 2"] as const;
const MAX_IMAGES = 24;

/** A gallery's images, each with its words, and how they are laid out and framed. */
export function GalleryView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
  getPos,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  // As typed, so a space at the end of a caption survives the next key; the preview gets them cleaned.
  const images: PlateImage[] = (
    Array.isArray(node.attrs.images) ? node.attrs.images : []
  ).filter((image: PlateImage) => safeSrc(image?.src));
  // Uploads land one after another: each appends to the list as it is by then.
  const latest = useRef(images);
  latest.current = images;
  const set = (next: PlateImage[]) =>
    updateAttributes({ images: next.slice(0, MAX_IMAGES) });
  const add = (src: string) => set([...latest.current, { src, alt: "" }]);
  const { picker, pick } = useImagePicker(add, true);
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);
  const frame: PlateFrame = PLATE_FRAMES.includes(node.attrs.frame)
    ? node.attrs.frame
    : "none";
  const layout: GalleryLayout = GALLERY_LAYOUTS.includes(node.attrs.layout)
    ? node.attrs.layout
    : "wide";
  const addUrl = () => {
    const src = safeSrc(url);
    if (!src) return;
    add(src);
    setUrl("");
  };
  const edit = (i: number, patch: Partial<PlateImage>) =>
    set(images.map((image, j) => (j === i ? { ...image, ...patch } : image)));
  const move = (i: number, by: -1 | 1) => {
    const next = [...images];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    set(next);
  };

  return (
    <BlockFrame
      name={tb("plateGallery")}
      selected={selected}
      onRemove={deleteNode}
      onLeave={leaveBlock({ editor, getPos, node })}
      attrs={{ "data-plate-gallery": "" }}
      controls={
        <>
          <Choice
            label={t("layout")}
            options={GALLERY_LAYOUTS}
            value={layout}
            onChange={(layout) => updateAttributes({ layout })}
            name={(o) => t(`layouts.${o}`)}
          />
          <Choice
            label={t("frame")}
            options={PLATE_FRAMES}
            value={frame}
            onChange={(next) => updateAttributes({ frame: next })}
            name={(o) => t(`frames.${o}`)}
          />
          {frame === "none" && (
            <Choice
              label={t("ratio")}
              options={RATIOS}
              value={
                RATIOS.includes(node.attrs.ratio) ? node.attrs.ratio : "16 / 10"
              }
              onChange={(ratio) => updateAttributes({ ratio })}
              name={(o) => o.replace(/ /g, "")}
            />
          )}
          <Action
            label={t("images", { count: images.length })}
            onClick={() => setOpen((o) => !o)}
          >
            {t("images", { count: images.length })}
          </Action>
          {(open || images.length === 0) && (
            // The image list, under the choices; it scrolls when long.
            <div className="max-h-[50svh] basis-full overflow-y-auto border border-foreground/30">
              {images.length > 0 && (
                <ol className="m-0 list-none divide-y divide-foreground/15 p-0">
                  {images.map((image, i) => (
                    <li
                      key={`${image.src}-${i}`}
                      className="m-0 grid grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-3 p-2"
                    >
                      {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
                      <img
                        src={image.src}
                        alt=""
                        className="aspect-square w-full border border-foreground/30 object-cover"
                      />
                      <div className="space-y-1.5">
                        <input
                          value={image.alt}
                          maxLength={300}
                          placeholder={t("alt")}
                          aria-label={t("alt")}
                          onChange={(e) => edit(i, { alt: e.target.value })}
                          className={FIELD}
                        />
                        <input
                          value={image.caption ?? ""}
                          maxLength={300}
                          placeholder={t("caption")}
                          aria-label={t("caption")}
                          onChange={(e) => edit(i, { caption: e.target.value })}
                          className={FIELD}
                        />
                        {frame === "browser" && (
                          <input
                            value={image.url ?? ""}
                            maxLength={200}
                            placeholder={t("address")}
                            aria-label={t("address")}
                            onChange={(e) => edit(i, { url: e.target.value })}
                            className={FIELD}
                          />
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <IconButton
                          label={t("moveUp")}
                          disabled={i === 0}
                          onClick={() => move(i, -1)}
                        >
                          <ArrowUp aria-hidden className="size-3.5" />
                        </IconButton>
                        <IconButton
                          label={t("moveDown")}
                          disabled={i === images.length - 1}
                          onClick={() => move(i, 1)}
                        >
                          <ArrowDown aria-hidden className="size-3.5" />
                        </IconButton>
                        <IconButton
                          label={t("imageDelete")}
                          onClick={() => set(images.filter((_, j) => j !== i))}
                        >
                          <X aria-hidden className="size-3.5" />
                        </IconButton>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {images.length < MAX_IMAGES && (
                <div className="flex flex-wrap items-center gap-2 border-foreground/15 border-t p-2">
                  <Action label={t("upload")} onClick={pick}>
                    <ImageUp aria-hidden className="size-3.5" />
                    {t("upload")}
                  </Action>
                  {picker}
                  {/* Not a form: the editor may sit inside one. */}
                  <div className="flex min-w-56 flex-1 items-center gap-1">
                    <span className={cn(LABEL, "shrink-0")}>{t("urlAdd")}</span>
                    <input
                      type="url"
                      value={url}
                      placeholder={t("urlPlaceholder")}
                      aria-label={t("urlAdd")}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter") return;
                        e.preventDefault();
                        addUrl();
                      }}
                      className={FIELD}
                    />
                    <button
                      type="button"
                      onClick={addUrl}
                      disabled={!safeSrc(url)}
                      className="border border-foreground px-2 py-1 font-mono text-[0.68rem] uppercase tracking-wider hover:bg-foreground/10 disabled:opacity-40"
                    >
                      {t("add")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      }
    >
      {images.length === 0 ? (
        <p className="border border-foreground/40 border-dashed p-8 text-center font-mono text-xs text-muted-foreground">
          {t("galleryEmpty")}
        </p>
      ) : (
        // As the reader shows it; editing happens in the bar, so the preview takes no clicks.
        <div inert className="pointer-events-none">
          <PlateGallery
            images={plateImages(images)}
            layout={layout}
            ratio={
              RATIOS.includes(node.attrs.ratio) ? node.attrs.ratio : "16 / 10"
            }
            frame={frame}
          />
        </div>
      )}
    </BlockFrame>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-7 place-items-center border border-foreground/30 hover:bg-foreground/10 disabled:opacity-30"
    >
      {children}
    </button>
  );
}
