import type { CSSProperties, ReactNode } from "react";
import { getAccessibleTextColor } from "@/components/document/color-utils";
import { cn } from "@/lib/utils";
import type { CoverPartData } from "./cover-part";
import { COVER_H, COVER_W, type ResolvedCover } from "./style";
import { titleSize } from "./title-fit";

const ORNAMENT = { fleuron: "❦", diamond: "◇", star: "✦", none: "" } as const;

/** Glyph width as a share of the type size, per face, for fitting the title. */
const EM = { serif: 0.5, sans: 0.62, mono: 0.62 } as const;
/** Capitals run about a fifth wider than mixed case. */
const CAPS_WIDTH = 1.2;

const SHADES = { none: 0, soft: 0.55, strong: 0.85 } as const;
const FILTERS = {
  none: undefined,
  grayscale: "grayscale(1)",
  sepia: "sepia(0.8)",
} as const;

const surname = (author: string) => author.trim().split(/\s+/).at(-1) ?? "";
const light = (ink: string) => ink.toUpperCase() === "#FFFFFF";

export function Photo({ style, src }: { style: ResolvedCover; src: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist
    <img
      src={src}
      alt=""
      decoding="async"
      className="absolute inset-0 size-full object-cover"
      style={{
        objectPosition: (style.focus ?? "center").replace("-", " "),
        filter: FILTERS[style.filter ?? "none"],
      }}
    />
  );
}

export function Logo({ ink, size = 28 }: { ink: string; size?: number }) {
  return (
    // biome-ignore lint/performance/noImgElement: a static mark at a fixed size
    <img
      src="/blklight-black.svg"
      alt=""
      width={size}
      height={size}
      className={cn("block", light(ink) && "invert")}
    />
  );
}

export function Front({
  data,
  style,
  footer,
}: {
  data: CoverPartData;
  style: ResolvedCover;
  footer?: ReactNode;
}) {
  const model = style.mode === "model" ? style.model : undefined;
  const eyebrow = data.eyebrow && (
    <p className="font-mono text-sm uppercase tracking-[0.3em] opacity-80">
      {data.eyebrow}
    </p>
  );
  const author = (
    <p className="font-mono text-base uppercase tracking-[0.25em] opacity-85">
      {data.author}
    </p>
  );
  const title = (max: number, extra?: CSSProperties) => (
    <p
      className="font-semibold leading-[1.02] tracking-tight text-balance"
      style={{
        fontSize: titleSize(data.title, {
          width: COVER_W - 112,
          max,
          min: 16,
          em:
            EM[style.face] *
            (extra?.textTransform === "uppercase" ? CAPS_WIDTH : 1),
        }),
        hyphens: "none",
        overflowWrap: "normal",
        ...extra,
      }}
    >
      {data.title}
    </p>
  );
  const end = footer && (
    <div className="relative mt-10 w-full self-stretch">{footer}</div>
  );

  if (style.mode === "image") {
    const shade = SHADES[style.shade ?? "strong"];
    const layout = style.layout ?? "bottom";
    return (
      <>
        {data.imageUrl && !style.wrap && (
          <Photo style={style} src={data.imageUrl} />
        )}
        {shade > 0 && (
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to ${layout === "top" ? "bottom" : "top"}, rgb(0 0 0 / ${shade}) 0%, rgb(0 0 0 / ${shade * 0.4}) 45%, transparent 70%)`,
            }}
          />
        )}
        <div
          className={cn(
            "relative flex h-full flex-col p-14",
            style.align === "center" && "text-center",
          )}
        >
          {eyebrow}
          <div
            className={cn(
              layout === "top" && "mt-10",
              layout === "center" && "my-auto",
              layout === "bottom" && "mt-auto",
            )}
          >
            {title(88)}
            <div className="mt-6">{author}</div>
          </div>
          {end}
        </div>
      </>
    );
  }

  if (model === "typographic")
    return (
      <div className="relative flex h-full flex-col p-14">
        {title(150, {
          fontWeight: 800,
          lineHeight: 0.9,
          letterSpacing: "-0.03em",
          textTransform: style.uppercase ? "uppercase" : undefined,
        })}
        <div className="mt-auto">{author}</div>
        {end}
      </div>
    );

  if (model === "frame")
    return (
      <>
        <div
          aria-hidden
          className="absolute inset-8 border-2"
          style={{ borderColor: style.accent }}
        >
          <div
            className="absolute inset-2 border"
            style={{ borderColor: style.accent }}
          />
        </div>
        <div className="relative flex h-full flex-col items-center justify-center px-20 py-16 text-center">
          {eyebrow}
          {ORNAMENT[style.ornament ?? "fleuron"] && (
            <span
              aria-hidden
              className="my-8 text-4xl"
              style={{ color: style.accent }}
            >
              {ORNAMENT[style.ornament ?? "fleuron"]}
            </span>
          )}
          {title(72)}
          <span
            aria-hidden
            className="my-8 h-px w-16"
            style={{ background: style.accent }}
          />
          {author}
          {end}
        </div>
      </>
    );

  if (model === "band") {
    const onBand = style.bandDirection !== "diagonal";
    const at = ((style.bandAt ?? 45) / 100) * COVER_H;
    return (
      <div className="relative flex h-full flex-col p-14">
        {eyebrow}
        {onBand ? (
          <div
            className="absolute right-14 left-14 flex items-center"
            style={{
              top: at - 75,
              height: 150,
              color: getAccessibleTextColor(style.accent),
            }}
          >
            {title(60)}
          </div>
        ) : (
          <div className="mt-auto">{title(72)}</div>
        )}
        <div className={cn(onBand && "mt-auto", !onBand && "mt-6")}>
          {author}
        </div>
        {end}
      </div>
    );
  }

  if (model === "pattern")
    return (
      <div className="relative flex h-full flex-col p-14">
        <div
          className="mt-auto p-8"
          style={{ background: style.background, color: style.ink }}
        >
          {title(64)}
          <div className="mt-4">{author}</div>
        </div>
        {end}
      </div>
    );

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-8 border border-current opacity-40"
      />
      <div className="relative flex h-full flex-col p-14">
        {eyebrow}
        <div className="my-auto">
          {title(80)}
          <div className="mt-6">{author}</div>
        </div>
        {end}
      </div>
    </>
  );
}

export function Spine({
  data,
  style,
  ink,
}: {
  data: CoverPartData;
  style: ResolvedCover;
  ink: string;
}) {
  const plate =
    style.mode === "model" && style.model === "pattern"
      ? { background: style.background, color: style.ink }
      : undefined;
  return (
    <div
      className="relative flex h-full flex-col items-center justify-between py-6"
      style={{
        boxShadow:
          "inset 2px 0 0 rgb(0 0 0 / 0.25), inset -2px 0 0 rgb(0 0 0 / 0.25)",
      }}
    >
      <span
        className="font-mono uppercase tracking-[0.25em] opacity-85 [writing-mode:vertical-rl]"
        style={{ fontSize: 14, ...plate }}
      >
        {surname(data.author)}
      </span>
      <span
        className="min-h-0 overflow-hidden px-1 font-semibold text-ellipsis whitespace-nowrap [writing-mode:vertical-rl]"
        style={{ fontSize: 30, maxHeight: "70%", ...plate }}
      >
        {data.title}
      </span>
      <Logo ink={plate ? style.ink : ink} size={32} />
    </div>
  );
}

export function Back({
  data,
  style,
  ink,
}: {
  data: CoverPartData;
  style: ResolvedCover;
  ink: string;
}) {
  const plate =
    style.mode === "model" && style.model === "pattern"
      ? { background: style.background, color: style.ink, padding: 28 }
      : undefined;
  return (
    <div className="relative flex h-full flex-col p-14">
      {data.blurb && (
        <p
          className="text-2xl leading-relaxed whitespace-pre-line"
          style={plate}
        >
          {data.blurb}
        </p>
      )}
      <div className="mt-auto flex items-end justify-between">
        <span
          className="flex items-center gap-3"
          style={plate ? { ...plate, padding: 10 } : undefined}
        >
          <Logo ink={plate ? style.ink : ink} size={42} />
          <span className="font-sans text-[1.7rem] font-semibold tracking-tight">
            Blklight
          </span>
        </span>
        <span
          aria-hidden
          className="block"
          style={plate ? { ...plate, padding: 10 } : undefined}
        >
          <span
            className="block h-14 w-32"
            style={{
              background:
                "repeating-linear-gradient(90deg, currentColor 0 3px, transparent 3px 6px, currentColor 6px 8px, transparent 8px 12px)",
            }}
          />
        </span>
      </div>
    </div>
  );
}
