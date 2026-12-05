import { cn } from "@/lib/utils";

export interface BookCoverData {
  title: string;
  author: string;
  imageUrl?: string | null;
  /** Small mono line at the top (e.g. the category). */
  eyebrow?: string;
}

/**
 * A book's front cover, drawn at the shelf's real cover size (the caller
 * scales it): the image with the title set over it, or, without an image, a
 * typographic cloth cover. The button opens the book.
 */
export function BookCover({
  cover,
  openLabel,
  onOpen,
}: {
  cover: BookCoverData;
  openLabel: string;
  onOpen: () => void;
}) {
  const image = !!cover.imageUrl;
  return (
    <div
      className={cn(
        "relative flex h-full flex-col overflow-hidden p-14 text-[oklch(0.95_0.01_85)]",
        !image && "bg-[oklch(0.3_0.06_25)] background-texture",
      )}
    >
      {image && (
        <>
          {/* biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist */}
          <img
            src={cover.imageUrl ?? undefined}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.85)_0%,rgb(0_0_0/0.35)_45%,transparent_70%)]"
          />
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
        <div className={cn("mt-auto", !image && "my-auto")}>
          <p className="font-serif text-6xl font-semibold leading-[1.05] tracking-tight text-balance">
            {cover.title}
          </p>
          <p className="mt-6 font-mono text-sm uppercase tracking-[0.25em] opacity-85">
            {cover.author}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="mt-10 w-full border border-current py-3 font-mono text-xs font-bold uppercase tracking-[0.25em] hover:bg-[oklch(0.95_0.01_85)] hover:text-[oklch(0.2_0_0)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          {openLabel}
        </button>
      </div>
    </div>
  );
}
