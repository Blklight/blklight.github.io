import { cn } from "@/lib/utils";
import type { CoverStyle } from "@/types/api.types";

export interface BookCoverData {
  title: string;
  author: string;
  imageUrl?: string | null;
  /** Small mono line at the top (e.g. the category). */
  eyebrow?: string;
  /** How the author drew the cover. */
  style?: CoverStyle | null;
}

const FACES: Record<NonNullable<CoverStyle["face"]>, string> = {
  crimson: 'var(--font-crimson), "Crimson Pro", ui-serif, Georgia, serif',
  garamond: "var(--font-serif)",
  mono: "var(--font-mono)",
};

/** Cloth colour and the ink set on it. */
const PALETTES: Record<
  NonNullable<CoverStyle["palette"]>,
  { cloth: string; ink: string }
> = {
  oxblood: { cloth: "oklch(0.3 0.06 25)", ink: "oklch(0.95 0.01 85)" },
  ink: { cloth: "oklch(0.22 0.02 260)", ink: "oklch(0.95 0.01 85)" },
  forest: { cloth: "oklch(0.3 0.05 155)", ink: "oklch(0.95 0.01 85)" },
  ochre: { cloth: "oklch(0.7 0.12 75)", ink: "oklch(0.2 0.02 60)" },
  paper: { cloth: "oklch(0.94 0.015 85)", ink: "oklch(0.2 0.01 60)" },
};

const SHADES: Record<NonNullable<CoverStyle["shade"]>, number> = {
  none: 0,
  soft: 0.55,
  strong: 0.85,
};

const FILTERS: Record<NonNullable<CoverStyle["filter"]>, string | undefined> = {
  none: undefined,
  grayscale: "grayscale(1)",
  sepia: "sepia(0.8)",
};

/**
 * A book's front cover, drawn at the shelf's real cover size (the caller
 * scales it): the image with the title set over it, or, without an image, a
 * typographic cloth cover. `style` is the author's choice of layout, face,
 * colour and image treatment. With `onOpen`, a button opens the book.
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
  style = style ?? cover.style;
  const image = !!cover.imageUrl;
  const layout = style?.layout ?? (image ? "bottom" : "center");
  const palette = PALETTES[style?.palette ?? "oxblood"];
  const ink = image ? PALETTES.oxblood.ink : palette.ink;
  const shade = SHADES[style?.shade ?? "strong"];
  const toward = layout === "top" ? "bottom" : "top";
  return (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden p-14",
        !image && "background-texture",
        style?.align === "center" && "text-center",
      )}
      style={{ color: ink, backgroundColor: image ? undefined : palette.cloth }}
    >
      {image && (
        <>
          {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
          <img
            src={cover.imageUrl ?? undefined}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover"
            style={{
              objectPosition: (style?.focus ?? "center").replace("-", " "),
              filter: FILTERS[style?.filter ?? "none"],
            }}
          />
          {shade > 0 && (
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to ${toward}, rgb(0 0 0 / ${shade}) 0%, rgb(0 0 0 / ${shade * 0.4}) 45%, transparent 70%)`,
              }}
            />
          )}
        </>
      )}
      {!image && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-8 border border-current opacity-40"
        />
      )}
      {/* Hinge: the board folds here, as on a hardcover. */}
      <div
        aria-hidden
        className="absolute inset-y-0 left-5 w-px bg-black/30 shadow-[1px_0_0_rgb(255_255_255/0.15)]"
      />
      <div className="relative flex h-full flex-col">
        {cover.eyebrow && (
          <p className="font-mono text-xs uppercase tracking-[0.3em] opacity-80">
            {cover.eyebrow}
          </p>
        )}
        <div
          className={cn(
            layout === "top" && "mt-10",
            layout === "center" && "my-auto",
            layout === "bottom" && "mt-auto",
          )}
        >
          <p
            className="text-6xl font-semibold leading-[1.05] tracking-tight text-balance"
            style={{ fontFamily: FACES[style?.face ?? "garamond"] }}
          >
            {cover.title}
          </p>
          <p className="mt-6 font-mono text-sm uppercase tracking-[0.25em] opacity-85">
            {cover.author}
          </p>
        </div>
        {onOpen && (
          <button
            type="button"
            onClick={onOpen}
            className={cn(
              "w-full border border-current py-3 font-mono text-xs font-bold uppercase tracking-[0.25em] hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
              layout === "bottom" ? "mt-10" : "mt-auto",
            )}
          >
            {openLabel}
          </button>
        )}
      </div>
    </div>
  );
}
