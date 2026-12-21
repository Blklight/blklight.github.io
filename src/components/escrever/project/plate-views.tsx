"use client";

import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { TONE } from "@/components/project/plate";
import { PLATE_TONES } from "@/components/project/project-types";
import { plateBand } from "@/features/project/project-read";
import { cn } from "@/lib/utils";
import { Action, BlockFrame, Choice, FIELD, LABEL } from "./block-frame";
import { useImagePicker } from "./use-image-picker";

/** A section's band as the reader prints it, numbered by a CSS counter the editor area resets, with its title written in place and its choices under it. */
export function PlateView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const band = plateBand(node.attrs);
  const { picker, pick } = useImagePicker((imageUrl) =>
    updateAttributes({ imageUrl }),
  );
  const image = !!band.imageUrl;
  return (
    <NodeViewWrapper
      contentEditable={false}
      data-plate=""
      className={cn(
        "not-prose my-10 border border-foreground bg-background text-foreground",
        selected && "outline-2 outline-offset-4 outline-foreground",
      )}
    >
      <div
        data-drag-handle
        className={cn(
          "relative isolate flex cursor-grab gap-4 px-4",
          image
            ? "bg-dark text-light"
            : cn(TONE[band.tone], band.texture && "background-texture"),
          band.size === "high"
            ? "min-h-56 items-end pt-12 pb-6"
            : "items-center py-5",
          band.align === "center" && "flex-col justify-center text-center",
        )}
      >
        {image && (
          <>
            {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
            <img
              src={band.imageUrl ?? undefined}
              alt=""
              className="absolute inset-0 -z-10 size-full object-cover"
            />
            <span
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-dark/90 via-dark/65 to-dark/40"
            />
          </>
        )}
        <span
          aria-hidden
          className="shrink-0 font-pixel text-2xl tabular-nums before:content-[counter(plate,decimal-leading-zero)] before:[counter-increment:plate]"
        />
        <input
          value={band.title}
          maxLength={200}
          placeholder={t("titlePlaceholder")}
          aria-label={t("titlePlaceholder")}
          onChange={(e) => updateAttributes({ title: e.target.value })}
          className={cn(
            "w-full min-w-0 cursor-text bg-transparent font-bold tracking-tight outline-none placeholder:text-current placeholder:opacity-50",
            band.size === "high" ? "text-4xl" : "text-3xl",
            band.align === "center" && "text-center",
          )}
        />
        <button
          type="button"
          aria-label={t("remove")}
          title={t("remove")}
          onClick={deleteNode}
          className="absolute top-1 right-1 grid size-7 cursor-pointer place-items-center outline-none hover:bg-current/15 focus-visible:ring-2 focus-visible:ring-current"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-foreground border-t p-2">
        <fieldset className="flex items-center gap-1">
          <legend className={cn(LABEL, "float-left mr-1")}>{t("tone")}</legend>
          {PLATE_TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              aria-pressed={band.tone === tone}
              aria-label={t(`tones.${tone}`)}
              title={t(`tones.${tone}`)}
              onClick={() => updateAttributes({ tone })}
              className={cn(
                TONE[tone],
                "background-texture size-6 border border-foreground",
                band.tone === tone &&
                  "outline-2 outline-offset-2 outline-foreground",
              )}
            />
          ))}
        </fieldset>
        <Choice
          label={t("align")}
          options={["left", "center"] as const}
          value={band.align}
          onChange={(align) => updateAttributes({ align })}
          name={(o) => t(o === "left" ? "alignLeft" : "alignCenter")}
        />
        <Choice
          label={t("size")}
          options={["low", "high"] as const}
          value={band.size}
          onChange={(size) => updateAttributes({ size })}
          name={(o) => t(o === "low" ? "sizeLow" : "sizeHigh")}
        />
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={band.texture}
            onChange={(e) => updateAttributes({ texture: e.target.checked })}
            className="accent-foreground"
          />
          <span className={LABEL}>{t("texture")}</span>
        </label>
        {image ? (
          <Action
            label={t("imageRemove")}
            onClick={() => updateAttributes({ imageUrl: null })}
          >
            <Trash2 aria-hidden className="size-3.5" />
            {t("imageRemove")}
          </Action>
        ) : (
          <Action label={t("imageAdd")} onClick={pick}>
            <ImagePlus aria-hidden className="size-3.5" />
            {t("imageAdd")}
          </Action>
        )}
        {picker}
      </div>
    </NodeViewWrapper>
  );
}

/** Someone's words and who said them, set as the reader shows them. */
export function QuoteView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  return (
    <BlockFrame
      name={tb("plateQuote")}
      selected={selected}
      onRemove={deleteNode}
      attrs={{ "data-plate-quote": "" }}
    >
      <div className="space-y-3 p-4">
        <textarea
          value={node.attrs.text ?? ""}
          maxLength={600}
          rows={3}
          placeholder={t("quote")}
          aria-label={t("quote")}
          onChange={(e) => updateAttributes({ text: e.target.value })}
          className="field-sizing-content w-full resize-none bg-transparent font-serif text-2xl italic leading-snug outline-none placeholder:text-muted-foreground"
        />
        <input
          value={node.attrs.cite ?? ""}
          maxLength={120}
          placeholder={t("cite")}
          aria-label={t("cite")}
          onChange={(e) => updateAttributes({ cite: e.target.value })}
          className={FIELD}
        />
      </div>
    </BlockFrame>
  );
}

type Stat = { value: string; label: string };

/** Big figures, each with what it measures; up to six. */
export function StatsView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  const items: Stat[] = Array.isArray(node.attrs.items) ? node.attrs.items : [];
  const set = (next: Stat[]) => updateAttributes({ items: next });
  return (
    <BlockFrame
      name={tb("plateStats")}
      selected={selected}
      onRemove={deleteNode}
      attrs={{ "data-plate-stats": "" }}
      controls={
        items.length < 6 && (
          <Action
            label={t("statAdd")}
            onClick={() => set([...items, { value: "", label: "" }])}
          >
            + {t("statAdd")}
          </Action>
        )
      }
    >
      <ul className="m-0 grid list-none gap-px bg-foreground/20 p-0 sm:grid-cols-3">
        {items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the rows are the list's positions
          <li key={i} className="relative m-0 space-y-2 bg-background p-3">
            <input
              value={item.value}
              maxLength={20}
              placeholder={t("value")}
              aria-label={t("value")}
              onChange={(e) =>
                set(
                  items.map((s, j) =>
                    j === i ? { ...s, value: e.target.value } : s,
                  ),
                )
              }
              className="w-full min-w-0 bg-transparent font-pixel text-4xl tabular-nums outline-none placeholder:text-muted-foreground"
            />
            <input
              value={item.label}
              maxLength={80}
              placeholder={t("label")}
              aria-label={t("label")}
              onChange={(e) =>
                set(
                  items.map((s, j) =>
                    j === i ? { ...s, label: e.target.value } : s,
                  ),
                )
              }
              className={FIELD}
            />
            <button
              type="button"
              aria-label={t("statRemove")}
              title={t("statRemove")}
              onClick={() => set(items.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 grid size-6 place-items-center hover:bg-foreground/10"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}
