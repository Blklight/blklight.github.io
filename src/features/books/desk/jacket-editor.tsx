"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import {
  type CoverPartName,
  JACKET_W,
} from "@/components/binding/cover/cover-part";
import { Jacket } from "@/components/binding/cover/jacket";
import {
  FACE_FAMILY,
  normalizeCoverStyle,
} from "@/components/binding/cover/style";
import { CoverUrlDialog } from "@/components/document/cover-url-dialog";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import type { CoverStyle } from "@/types/api.types";
import type { BookFull } from "../api";
import { CoverControls } from "./cover-controls";
import { useBookSave } from "./use-book-save";

/** The open jacket's scale on the desk. */
const SCALE = 0.6;

/**
 * The cover opened flat (back, spine, front) as the desk's centrepiece: the
 * title is edited on the front, the blurb on the back, and the controls
 * under it redraw the whole jacket live.
 */
export function JacketEditor({
  book,
  onSaveState,
}: {
  book: BookFull;
  onSaveState: (state: SaveState) => void;
}) {
  const t = useTranslations("bookDesk.jacket");
  const save = useBookSave(book, onSaveState);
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
  const commitTitle = () => {
    setEditing(null);
    const next = title.trim();
    if (!next) return setTitle(book.title);
    if (next !== book.title) save({ title: next });
  };
  const commitBlurb = () => {
    setEditing(null);
    const next = blurb.trim();
    if (next !== (book.description ?? "")) save({ description: next || null });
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
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                setTitle(book.title);
                setEditing(null);
              }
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
            onChange={(e) => setBlurb(e.target.value)}
            onBlur={commitBlurb}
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
    <section aria-label={t("label")} className="flex min-w-0 flex-col gap-6">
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
              eyebrow: book.category?.name,
              blurb,
            }}
            style={resolved}
            scale={SCALE}
            renderPart={part}
          />
          <div
            style={{ width: JACKET_W * SCALE }}
            className="mt-2 grid grid-cols-[minmax(0,630fr)_minmax(0,96fr)_minmax(0,630fr)] whitespace-nowrap [&>span]:flex [&>span]:justify-center font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground"
          >
            <span>{t("parts.back")}</span>
            <span>{t("parts.spine")}</span>
            <span>{t("parts.front")}</span>
          </div>
        </div>
      </div>
      <CoverControls
        style={style}
        title={title}
        hasImage={!!imageUrl}
        onChange={changeStyle}
        onPickImage={() => setPicking(true)}
        onRemoveImage={() => {
          setImageUrl(null);
          const next: CoverStyle = { ...style, mode: "plain" };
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
