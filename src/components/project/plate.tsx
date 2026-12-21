import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { PlateBand, PlateTone } from "./project-types";

/** Inks print with ink text in every theme; ink and paper follow it. */
export const TONE: Record<PlateTone, string> = {
  tinta: "bg-foreground text-background",
  papel: "bg-background text-foreground",
  amarelo: "bg-cyber-yellow-300 text-dark",
  laranja: "bg-orange-400 text-dark",
  magenta: "bg-magenta-400 text-dark",
  violeta: "bg-blklight-400 text-dark",
  azul: "bg-bluesky-300 text-dark",
};

/**
 * One plate of a project: its title band across the page, then what it shows. The band's alignment carries to the
 * text below it; its title takes the document's typeface, as an article's headings do.
 */
export function Plate({
  id,
  number,
  band,
  fontClass,
  children,
}: {
  id: string;
  number: number;
  band: PlateBand;
  fontClass: string;
  children: ReactNode;
}) {
  const image = !!band.imageUrl;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-align={band.align}
      className="group/plate scroll-mt-14 border-foreground border-b"
    >
      <header
        className={cn(
          "relative isolate flex border-foreground border-b px-4 md:px-8",
          image
            ? "bg-dark text-light"
            : cn(
                TONE[band.tone],
                band.texture !== false && "background-texture",
              ),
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
            "flex max-w-5xl items-baseline gap-4 md:gap-6",
            band.align === "center" && "flex-col items-center gap-2",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "font-pixel tabular-nums",
              band.size === "high" ? "text-3xl md:text-4xl" : "text-2xl",
            )}
          >
            {String(number).padStart(2, "0")}
          </span>
          <h2
            id={`${id}-title`}
            data-doc-title
            className={cn(
              fontClass,
              "text-balance font-bold tracking-tight",
              band.size === "high"
                ? "text-4xl leading-[0.95] md:text-6xl"
                : "text-3xl leading-tight md:text-4xl",
            )}
          >
            {band.title}
          </h2>
        </div>
      </header>
      <div
        className={cn(
          "space-y-10 px-4 py-10 md:space-y-14 md:px-8 md:py-16",
          band.texture !== false && "background-texture",
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Text set as an article's (`.doc-prose`), at the paper's measure; centered under a centered band. */
export function PlateText({
  heading,
  fontClass,
  children,
}: {
  heading?: string;
  fontClass: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "doc-prose max-w-[43rem] group-data-[align=center]/plate:mx-auto",
        fontClass,
      )}
    >
      {heading && <h3>{heading}</h3>}
      {children}
    </div>
  );
}

/** Two blocks side by side on wide screens (text beside its code, say); stacked below that. */
export function PlateColumns({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14 [&>*]:min-w-0 [&>*]:max-w-none">
      {children}
    </div>
  );
}

/** Figures that carry the plate: big numbers on a ruled grid. */
export function PlateStats({
  items,
}: {
  items: { value: string; label: string }[];
}) {
  return (
    <dl className="grid grid-cols-2 border-foreground border-t border-l md:grid-flow-col md:grid-cols-none">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col-reverse justify-between gap-6 border-foreground border-r border-b p-5 md:p-6"
        >
          <dt className="max-w-[24ch] font-mono text-xs uppercase leading-relaxed tracking-widest">
            {item.label}
          </dt>
          <dd className="font-pixel text-5xl tabular-nums leading-none md:text-7xl">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Someone's own words: a user in an interview, a client, a reviewer. */
export function PlateQuote({ text, cite }: { text: string; cite: string }) {
  return (
    <figure className="max-w-4xl group-data-[align=center]/plate:mx-auto group-data-[align=center]/plate:text-center">
      <blockquote className="text-balance font-serif text-3xl italic leading-snug md:text-4xl">
        “{text}”
      </blockquote>
      <figcaption className="mt-4 font-mono text-xs uppercase tracking-widest">
        {cite}
      </figcaption>
    </figure>
  );
}
