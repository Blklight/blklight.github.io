import { crimsonPro } from "@/features/books/reader/fonts";
import type { CoverStyle } from "@/types/api.types";
import { CoverPart } from "./cover/cover-part";
import { normalizeCoverStyle } from "./cover/style";

export interface BookCoverData {
  title: string;
  author: string;
  imageUrl?: string | null;
  /** Small mono line at the top (e.g. the category). */
  eyebrow?: string;
  /** Back cover text. */
  blurb?: string | null;
  /** How the author drew the cover. */
  style?: CoverStyle | null;
}

/**
 * A book's front cover at the shelf's real size (630×808; the caller scales
 * it), drawn from the author's cover style. With `onOpen`, a button opens it.
 */
export function BookCover({
  cover,
  style,
  openLabel,
  onOpen,
}: {
  cover: BookCoverData;
  style?: CoverStyle | null;
  openLabel?: string;
  onOpen?: () => void;
}) {
  const resolved = normalizeCoverStyle(style ?? cover.style, !!cover.imageUrl);
  return (
    <CoverPart
      part="front"
      data={cover}
      style={resolved}
      className={crimsonPro.variable}
      footer={
        onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className="w-full border border-current py-3 font-mono text-xs font-bold uppercase tracking-[0.25em] hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
          >
            {openLabel}
          </button>
        )
      }
    />
  );
}

/** A book's spine as the cover draws it; fills its box (the shelf sets the size). */
export function BookSpine({
  cover,
  style,
}: {
  cover: BookCoverData;
  style?: CoverStyle | null;
}) {
  return (
    <CoverPart
      part="spine"
      data={cover}
      style={normalizeCoverStyle(style ?? cover.style, !!cover.imageUrl)}
      className={crimsonPro.variable}
    />
  );
}
