"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  type CoverPartName,
  JACKET_W,
} from "@/components/binding/cover/cover-part";
import { Jacket } from "@/components/binding/cover/jacket";
import {
  COVER_H,
  FACE_FAMILY,
  normalizeCoverStyle,
} from "@/components/binding/cover/style";
import { CoverUrlDialog } from "@/components/document/cover-url-dialog";
import { useCategoryName } from "@/features/documents/use-category-name";
import type { CoverStyle } from "@/types/api.types";
import type { BookFull } from "../api";
import { CoverControls } from "./cover-controls";
import type { SaveBook } from "./use-book-save";

/** The open jacket fills its column, between a size still editable and one that stays a desk object. */
const MIN_SCALE = 0.42;
const MAX_SCALE = 1;
/** Room kept above and below the jacket so it fits the screen with the bar over it. */
const CHROME_H = 260;

/**
 * The cover opened flat (back, spine, front) as the desk's centrepiece: the
 * title is edited on the front, the blurb on the back, and the controls
 * under it redraw the whole jacket live.
 */
export function JacketEditor({
  book,
  save,
  aside,
}: {
  book: BookFull;
  save: SaveBook;
  /** Set beside the jacket (the catalogue card); the controls run under both. */
  aside?: ReactNode;
}) {
  const categoryName = useCategoryName();
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => {
      const byWidth = el.clientWidth / JACKET_W;
      const byHeight = (window.innerHeight - CHROME_H) / COVER_H;
      setScale(
        Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(byWidth, byHeight))),
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  const t = useTranslations("bookDesk.jacket");
  const [title, setTitle] = useState(book.title);
  const [blurb, setBlurb] = useState(book.description ?? "");
  const [imageUrl, setImageUrl] = useState(book.coverImageUrl);
  const [style, setStyle] = useState<CoverStyle>(() => {
    const { ink: _ink, ...resolved } = normalizeCoverStyle(
      book.coverStyle,
      !!book.coverImageUrl,
    );
    return resolved;
  });
  const [editing, setEditing] = useState<CoverPartName | null>(null);
  const [picking, setPicking] = useState(false);

  const changeStyle = (next: CoverStyle) => {
    setStyle(next);
    save({ coverStyle: next });
  };
  const lastTitle = useRef(book.title);
  const typeTitle = (value: string) => {
    setTitle(value);
    const next = value.trim();
    if (!next || next === lastTitle.current) return;
    lastTitle.current = next;
    save({ title: next });
  };
  const commitTitle = () => {
    setEditing(null);
    if (!title.trim()) setTitle(lastTitle.current);
  };
  const typeBlurb = (value: string) => {
    setBlurb(value);
    save({ description: value.trim() || null });
  };

  const author = book.author.displayName || book.author.username;
  const family = FACE_FAMILY[style.face ?? "serif"];

  const part = (name: CoverPartName, node: ReactNode) => (
    <div className="group relative">
      {node}
      {name !== "spine" && editing !== name && (
        <button
          type="button"
          aria-label={t(`edit.${name}`)}
          onClick={() => setEditing(name)}
          className="absolute inset-0 outline-offset-[-6px] hover:outline-2 hover:outline-dashed hover:outline-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
          style={{ color: "rgb(255 255 255 / 0.7)" }}
        />
      )}
      {editing === "front" && name === "front" && (
        <div className="absolute inset-x-10 top-1/3 bg-background/95 p-6 shadow-xl">
          <input
            autoFocus
            aria-label={t("titleLabel")}
            value={title}
            maxLength={200}
            onChange={(e) => typeTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") e.currentTarget.blur();
            }}
            className="w-full bg-transparent text-6xl font-semibold text-foreground outline-none"
            style={{ fontFamily: family }}
          />
        </div>
      )}
      {editing === "back" && name === "back" && (
        <div className="absolute inset-10 bg-background/95 p-6 shadow-xl">
          <textarea
            autoFocus
            aria-label={t("blurbLabel")}
            placeholder={t("blurbPlaceholder")}
            value={blurb}
            maxLength={500}
            onChange={(e) => typeBlurb(e.target.value)}
            onBlur={() => setEditing(null)}
            onKeyDown={(e) => {
              if (e.key === "Escape") e.currentTarget.blur();
            }}
            className="size-full resize-none bg-transparent text-3xl leading-snug text-foreground outline-none"
            style={{ fontFamily: family }}
          />
        </div>
      )}
    </div>
  );

  const resolved = normalizeCoverStyle(style, !!imageUrl);

  return (
    <section aria-label={t("label")} className="flex min-w-0 flex-col gap-8">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div ref={frame} className="flex min-w-0 flex-col gap-4">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
            {t("hint")}
          </p>
          <div className="max-w-full overflow-x-auto pb-2">
            <div className="w-max">
              <Jacket
                data={{
                  title,
                  author,
                  imageUrl,
                  eyebrow: book.category
                    ? categoryName(book.category)
                    : undefined,
                  blurb,
                }}
                style={resolved}
                scale={scale}
                renderPart={part}
              />
              <div
                style={{ width: JACKET_W * scale }}
                className="mt-2 grid grid-cols-[minmax(0,630fr)_minmax(0,96fr)_minmax(0,630fr)] whitespace-nowrap [&>span]:flex [&>span]:justify-center font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground"
              >
                <span>{t("parts.back")}</span>
                <span>{t("parts.spine")}</span>
                <span>{t("parts.front")}</span>
              </div>
            </div>
          </div>
        </div>
        {aside}
      </div>
      <CoverControls
        style={style}
        title={title}
        hasImage={!!imageUrl}
        onChange={changeStyle}
        onPickImage={() => setPicking(true)}
        onRemoveImage={() => {
          setImageUrl(null);
          const next: CoverStyle = {
            ...style,
            mode: style.mode === "image" ? "plain" : style.mode,
          };
          setStyle(next);
          save({ coverImageUrl: null, coverStyle: next });
        }}
      />
      <CoverUrlDialog
        isOpen={picking}
        onClose={() => setPicking(false)}
        initialUrl={imageUrl ?? ""}
        onSubmit={(url) => {
          setPicking(false);
          if (!url) return;
          setImageUrl(url);
          const next: CoverStyle = { ...style, mode: "image" };
          setStyle(next);
          save({ coverImageUrl: url, coverStyle: next });
        }}
      />
    </section>
  );
}
