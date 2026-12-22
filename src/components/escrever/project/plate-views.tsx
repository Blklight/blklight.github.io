"use client";

import type { NodeViewProps } from "@tiptap/react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { KeyboardEvent } from "react";
import { TONE } from "@/components/project/plate";
import { PLATE_TONES } from "@/components/project/project-types";
import { plateBand } from "@/features/project/project-read";
import { cn } from "@/lib/utils";
import { Action, BlockFrame, Choice, LABEL, leaveBlock } from "./block-frame";
import { useImagePicker } from "./use-image-picker";

/** A one-line field that wraps where it is narrow, as its text does for the reader. The padding keeps descenders. */
const WRAPPING =
  "field-sizing-content -mb-[0.15em] block w-full resize-none overflow-hidden bg-transparent pb-[0.15em] outline-none";
const oneLine = (e: KeyboardEvent) => {
  if (e.key === "Enter") e.preventDefault();
};

/**
 * A section's band as the reader prints it, its title written in place. Numbered by a CSS counter the project canvas
 * resets, so the numbers follow the bands' order.
 */
export function PlateView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
  getPos,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  const band = plateBand(node.attrs);
  const { picker, pick } = useImagePicker((imageUrl) =>
    updateAttributes({ imageUrl }),
  );
  const image = !!band.imageUrl;
  return (
    <BlockFrame
      name={tb("plate")}
      selected={selected}
      onRemove={deleteNode}
      onLeave={leaveBlock({ editor, getPos, node })}
      attrs={{ "data-plate": "" }}
      className="mt-24 mb-10 border-foreground border-y"
      toolbar="below"
      controls={
        <>
          <fieldset className="flex items-center gap-1">
            <legend className={cn(LABEL, "float-left mr-1")}>
              {t("tone")}
            </legend>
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
        </>
      }
    >
      <div
        className={cn(
          "relative isolate flex px-4 md:px-8",
          image
            ? "bg-dark text-light"
            : cn(TONE[band.tone], band.texture && "background-texture"),
          band.size === "high"
            ? "min-h-[45svh] items-end pt-16 pb-8 md:pb-12"
            : "items-center py-6 md:py-8",
          band.align === "center" && "justify-center text-center",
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
        <div
          className={cn(
            "flex w-full max-w-5xl items-baseline gap-4 md:gap-6",
            band.align === "center" && "flex-col items-center gap-2",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "shrink-0 font-pixel tabular-nums before:content-[counter(plate,decimal-leading-zero)] before:[counter-increment:plate]",
              band.size === "high" ? "text-3xl md:text-4xl" : "text-2xl",
            )}
          />
          <textarea
            value={node.attrs.title ?? ""}
            rows={1}
            data-band-title
            onKeyDown={oneLine}
            maxLength={200}
            placeholder={t("titlePlaceholder")}
            aria-label={t("titlePlaceholder")}
            onChange={(e) => updateAttributes({ title: e.target.value })}
            className={cn(
              WRAPPING,
              "min-w-0 text-balance font-bold tracking-tight placeholder:text-current placeholder:opacity-40",
              band.size === "high"
                ? "text-4xl leading-[0.95] md:text-6xl"
                : "text-3xl leading-tight md:text-4xl",
              band.align === "center" && "text-center",
            )}
          />
        </div>
      </div>
    </BlockFrame>
  );
}

/** Someone's words and who said them, written where the reader sees them. */
export function QuoteView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
  getPos,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  return (
    <BlockFrame
      name={tb("plateQuote")}
      selected={selected}
      onRemove={deleteNode}
      onLeave={leaveBlock({ editor, getPos, node })}
      attrs={{ "data-plate-quote": "" }}
      toolbar="below"
    >
      <figure className="max-w-4xl">
        <textarea
          value={node.attrs.text ?? ""}
          maxLength={600}
          rows={2}
          placeholder={t("quote")}
          aria-label={t("quote")}
          onChange={(e) => updateAttributes({ text: e.target.value })}
          className="field-sizing-content w-full resize-none text-balance bg-transparent font-serif text-3xl italic leading-snug outline-none placeholder:text-muted-foreground md:text-4xl"
        />
        <input
          value={node.attrs.cite ?? ""}
          maxLength={120}
          placeholder={t("cite")}
          aria-label={t("cite")}
          onChange={(e) => updateAttributes({ cite: e.target.value })}
          className="mt-4 w-full bg-transparent font-mono text-xs uppercase tracking-widest outline-none placeholder:text-muted-foreground"
        />
      </figure>
    </BlockFrame>
  );
}

type Stat = { value: string; label: string };

/** Big figures on the reader's ruled grid, each written in place; up to six. */
export function StatsView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
  getPos,
}: NodeViewProps) {
  const t = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  const items: Stat[] = Array.isArray(node.attrs.items) ? node.attrs.items : [];
  const set = (next: Stat[]) => updateAttributes({ items: next });
  const edit = (i: number, patch: Partial<Stat>) =>
    set(items.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <BlockFrame
      name={tb("plateStats")}
      selected={selected}
      onRemove={deleteNode}
      onLeave={leaveBlock({ editor, getPos, node })}
      attrs={{ "data-plate-stats": "" }}
      toolbar="below"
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
      <ul className="m-0 grid list-none grid-cols-2 border-foreground border-t border-l p-0 md:grid-flow-col md:grid-cols-none">
        {items.map((item, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: the rows are the list's positions
            key={i}
            className="relative m-0 flex flex-col justify-between gap-6 border-foreground border-r border-b p-5 md:p-6"
          >
            <input
              value={item.value}
              maxLength={20}
              placeholder={t("value")}
              aria-label={t("value")}
              onChange={(e) => edit(i, { value: e.target.value })}
              className="w-full min-w-0 bg-transparent font-pixel text-5xl tabular-nums leading-none outline-none placeholder:text-muted-foreground md:text-7xl"
            />
            <textarea
              value={item.label}
              rows={1}
              onKeyDown={oneLine}
              maxLength={80}
              placeholder={t("label")}
              aria-label={t("label")}
              onChange={(e) => edit(i, { label: e.target.value })}
              className={cn(
                WRAPPING,
                "font-mono text-xs uppercase leading-relaxed tracking-widest placeholder:text-muted-foreground",
              )}
            />
            <button
              type="button"
              aria-label={t("statRemove")}
              title={t("statRemove")}
              onClick={() => set(items.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 hidden size-6 place-items-center hover:bg-foreground/10 group-focus-within/block:grid group-data-selected/block:grid"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </BlockFrame>
  );
}
