"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/binding/book-cover";
import { CoverUrlDialog } from "@/components/document/cover-url-dialog";
import { Button } from "@/components/ui/button";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import { cn } from "@/lib/utils";
import type { CoverStyle } from "@/types/api.types";
import { type BookFull, updateBook } from "../api";
import { crimsonPro } from "../reader/fonts";
import { ownBookKey } from "./use-book-actions";

type Choice<K extends keyof CoverStyle> = NonNullable<CoverStyle[K]>;

const LAYOUTS: Choice<"layout">[] = ["top", "center", "bottom"];
const ALIGNS: Choice<"align">[] = ["left", "center"];
const FACES: Choice<"face">[] = ["crimson", "garamond", "mono"];
const PALETTES: Record<Choice<"palette">, string> = {
  oxblood: "oklch(0.3 0.06 25)",
  ink: "oklch(0.22 0.02 260)",
  forest: "oklch(0.3 0.05 155)",
  ochre: "oklch(0.7 0.12 75)",
  paper: "oklch(0.94 0.015 85)",
};
const SHADES: Choice<"shade">[] = ["none", "soft", "strong"];
const FILTERS: Choice<"filter">[] = ["none", "grayscale", "sepia"];
const FOCUS: Choice<"focus">[] = [
  "top-left",
  "top",
  "top-right",
  "left",
  "center",
  "right",
  "bottom-left",
  "bottom",
  "bottom-right",
];

/** The cover at its real size beside the choices that draw it; saved 800 ms after the last change. */
export function CoverStudio({
  book,
  onSaveState,
}: {
  book: BookFull;
  onSaveState: (state: SaveState) => void;
}) {
  const t = useTranslations("bookEditor.coverStudio");
  const queryClient = useQueryClient();
  const [imageUrl, setImageUrl] = useState(book.coverImageUrl);
  const [style, setStyle] = useState<CoverStyle>(book.coverStyle ?? {});
  const [picking, setPicking] = useState(false);
  const saved = useRef(JSON.stringify({ imageUrl, style }));

  useEffect(() => {
    const json = JSON.stringify({ imageUrl, style });
    if (json === saved.current) return;
    onSaveState("pending");
    const timer = setTimeout(() => {
      onSaveState("saving");
      updateBook(book.id, { coverImageUrl: imageUrl, coverStyle: style })
        .then(() => {
          saved.current = json;
          onSaveState("saved");
          queryClient.setQueryData<BookFull>(ownBookKey(book.id), (b) =>
            b ? { ...b, coverImageUrl: imageUrl, coverStyle: style } : b,
          );
        })
        .catch(() => onSaveState("error"));
    }, 800);
    return () => clearTimeout(timer);
  }, [imageUrl, style, book.id, onSaveState, queryClient]);

  const set = <K extends keyof CoverStyle>(key: K, value: CoverStyle[K]) =>
    setStyle((s) => ({ ...s, [key]: value }));
  const image = !!imageUrl;

  return (
    <div
      className={cn(
        "grid items-start gap-10 xl:grid-cols-[auto_minmax(0,1fr)]",
        crimsonPro.variable,
      )}
    >
      <div
        className="relative mx-auto overflow-hidden shadow-xl"
        style={{ width: 378, height: 485 }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: 630, height: 808, transform: "scale(0.6)" }}
        >
          <BookCover
            cover={{
              title: book.title || "—",
              author: book.author.displayName || book.author.username,
              imageUrl,
              eyebrow: book.category?.name,
            }}
            style={style}
          />
        </div>
      </div>

      <div className="flex max-w-xl flex-col gap-6">
        <Group label={t("image")}>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPicking(true)}
            >
              {t(image ? "changeImage" : "addImage")}
            </Button>
            {image && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setImageUrl(null)}
              >
                {t("removeImage")}
              </Button>
            )}
          </div>
        </Group>

        {image && (
          <>
            <Group label={t("focus")}>
              <div className="grid w-24 grid-cols-3 gap-1">
                {FOCUS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-label={t(`focusAt.${f}`)}
                    aria-pressed={(style.focus ?? "center") === f}
                    onClick={() => set("focus", f)}
                    className="aspect-square border border-foreground/30 aria-pressed:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  />
                ))}
              </div>
            </Group>
            <Options
              label={t("shade")}
              values={SHADES}
              current={style.shade ?? "strong"}
              name={(v) => t(`shades.${v}`)}
              onPick={(v) => set("shade", v)}
            />
            <Options
              label={t("filter")}
              values={FILTERS}
              current={style.filter ?? "none"}
              name={(v) => t(`filters.${v}`)}
              onPick={(v) => set("filter", v)}
            />
          </>
        )}

        <Options
          label={t("layout")}
          values={LAYOUTS}
          current={style.layout ?? (image ? "bottom" : "center")}
          name={(v) => t(`layouts.${v}`)}
          onPick={(v) => set("layout", v)}
        />
        <Options
          label={t("align")}
          values={ALIGNS}
          current={style.align ?? "left"}
          name={(v) => t(`aligns.${v}`)}
          onPick={(v) => set("align", v)}
        />
        <Options
          label={t("face")}
          values={FACES}
          current={style.face ?? "garamond"}
          name={(v) => t(`faces.${v}`)}
          onPick={(v) => set("face", v)}
        />
        {!image && (
          <Group label={t("palette")}>
            <div className="flex gap-2">
              {(Object.keys(PALETTES) as Choice<"palette">[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-label={t(`palettes.${p}`)}
                  aria-pressed={(style.palette ?? "oxblood") === p}
                  onClick={() => set("palette", p)}
                  className="size-9 border border-foreground/30 outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-solid aria-pressed:outline-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  style={{ backgroundColor: PALETTES[p] }}
                />
              ))}
            </div>
          </Group>
        )}
      </div>

      <CoverUrlDialog
        isOpen={picking}
        onClose={() => setPicking(false)}
        initialUrl={imageUrl ?? ""}
        onSubmit={(url) => {
          setImageUrl(url || null);
          setPicking(false);
        }}
      />
    </div>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

function Options<V extends string>({
  label,
  values,
  current,
  name,
  onPick,
}: {
  label: string;
  values: V[];
  current: V;
  name: (value: V) => string;
  onPick: (value: V) => void;
}) {
  return (
    <Group label={label}>
      <div className="flex flex-wrap border border-foreground/20">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={current === v}
            onClick={() => onPick(v)}
            className="flex-1 px-3 py-2 text-sm aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
          >
            {name(v)}
          </button>
        ))}
      </div>
    </Group>
  );
}
