import type { CSSProperties, ReactNode } from "react";
import { getAccessibleTextColor } from "@/components/document/color-utils";
import { ImageTextures } from "@/components/image-filters/image-textures";
import { cn } from "@/lib/utils";
import { Back, Front, Logo, Photo, Spine } from "./cover-faces";
import { patternShapes, seedFrom } from "./pattern";
import {
  BOOK_SPINE_W,
  COVER_H,
  COVER_W,
  FACE_FAMILY,
  type ResolvedCover,
} from "./style";

export type CoverPartName = "front" | "spine" | "back";

export interface CoverPartData {
  title: string;
  author: string;
  imageUrl?: string | null;
  /** Small mono line at the top of the front (e.g. the category). */
  eyebrow?: string;
  /** Back cover text. */
  blurb?: string | null;
}

/** The open jacket's width at real scale: back, spine, front. */
export const JACKET_W = COVER_W * 2 + BOOK_SPINE_W;

const OFFSET: Record<CoverPartName, number> = {
  back: 0,
  spine: COVER_W,
  front: COVER_W + BOOK_SPINE_W,
};

/**
 * Something drawn across the whole open jacket (a band, a print, a wrapped
 * image): each part shows its own slice of it.
 */
function JacketLayer({
  part,
  children,
}: {
  part: CoverPartName;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0"
      style={{ left: -OFFSET[part], width: JACKET_W, height: COVER_H }}
    >
      {children}
    </div>
  );
}

function Band({ style }: { style: ResolvedCover }) {
  const at = ((style.bandAt ?? 45) / 100) * COVER_H;
  const diagonal = style.bandDirection === "diagonal";
  return (
    <div
      className="absolute"
      style={{
        left: diagonal ? -120 : 0,
        width: diagonal ? JACKET_W + 240 : JACKET_W,
        top: at - 75,
        height: diagonal ? 120 : 150,
        background: style.accent,
        transform: diagonal ? "rotate(-14deg)" : undefined,
        transformOrigin: "center",
      }}
    />
  );
}

function Print({ style, title }: { style: ResolvedCover; title: string }) {
  const shapes = patternShapes(
    style.seed ?? seedFrom(title),
    style.pattern ?? "circles",
    JACKET_W,
    COVER_H,
  );
  const colour = [style.accent, style.ink];
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: decorative print inside an aria-hidden layer
    <svg
      aria-hidden
      className="absolute inset-0"
      width={JACKET_W}
      height={COVER_H}
      viewBox={`0 0 ${JACKET_W} ${COVER_H}`}
    >
      {shapes.map((s, i) => {
        const fill = colour[s.c];
        const key = `${s.t}-${i}`;
        if (s.t === "circle")
          return <circle key={key} cx={s.x} cy={s.y} r={s.s} fill={fill} />;
        if (s.t === "half")
          return (
            <path
              key={key}
              d={`M${s.x} ${s.y + s.s * 2} a${s.s} ${s.s} 0 0 1 ${s.s * 2} 0z`}
              fill={fill}
            />
          );
        if (s.t === "line")
          return (
            <line
              key={key}
              x1={s.flip ? s.x + s.s : s.x}
              y1={s.y}
              x2={s.flip ? s.x : s.x + s.s}
              y2={s.y + s.s}
              stroke={fill}
              strokeWidth={4}
            />
          );
        return s.t === "rect" && style.pattern === "stripes" ? (
          <rect
            key={key}
            x={s.x}
            y={0}
            width={s.s}
            height={COVER_H}
            fill={fill}
          />
        ) : (
          <rect
            key={key}
            x={s.x}
            y={s.y}
            width={s.s}
            height={s.s}
            fill={fill}
          />
        );
      })}
    </svg>
  );
}

/** Ink and backdrop of each part, before its text is laid on it. */
function surface(part: CoverPartName, style: ResolvedCover) {
  if (
    part === "spine" &&
    style.mode === "model" &&
    style.model === "typographic"
  )
    return { bg: style.accent, ink: getAccessibleTextColor(style.accent) };
  if (style.mode === "image" && !(part === "front" || style.wrap))
    return { bg: "#1b1b1b", ink: "#FFFFFF" };
  return {
    bg: style.mode === "image" ? "#1b1b1b" : style.background,
    ink: style.ink,
  };
}

/**
 * One part of a book's cover (front, spine or back) at real scale: 630×808
 * for the boards, 96×808 for the spine, which also fills whatever box holds
 * it. Everything comes from the style: models, a plain colour, or an image.
 */
export function CoverPart({
  part,
  data,
  style,
  footer,
  className,
}: {
  part: CoverPartName;
  data: CoverPartData;
  style: ResolvedCover;
  /** Placed last on the front (e.g. the shelf's "open" button). */
  footer?: ReactNode;
  className?: string;
}) {
  const { bg, ink } = surface(part, style);
  const family = FACE_FAMILY[style.face];
  const model = style.mode === "model" ? style.model : undefined;
  const box: CSSProperties = {
    backgroundColor: bg,
    color: ink,
    fontFamily: family,
    ...(part === "spine"
      ? { width: "100%", height: "100%" }
      : { width: COVER_W, height: COVER_H }),
  };

  const shared =
    model === "band" ? (
      <JacketLayer part={part}>
        <Band style={style} />
      </JacketLayer>
    ) : model === "pattern" ? (
      <JacketLayer part={part}>
        <Print style={style} title={data.title} />
      </JacketLayer>
    ) : style.mode === "image" && data.imageUrl && style.wrap ? (
      <JacketLayer part={part}>
        <Photo style={style} src={data.imageUrl} />
      </JacketLayer>
    ) : null;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={box}
      data-cover-part={part}
    >
      {shared}
      {part === "front" && <Front data={data} style={style} footer={footer} />}
      {part === "spine" && <Spine data={data} style={style} ink={ink} />}
      {part === "back" && <Back data={data} style={style} ink={ink} />}
      {part === "front" && style.logo && style.logo !== "none" && (
        <div
          className="absolute"
          style={{
            // The title sits at the foot of an image cover, so the mark goes to the head.
            ...(style.mode === "image" &&
            (style.layout ?? "bottom") === "bottom"
              ? { top: 48 }
              : { bottom: 48 }),
            ...(style.logo === "corner"
              ? { right: 48 }
              : { left: "50%", transform: "translateX(-50%)" }),
          }}
        >
          {/* On the pattern the mark gets a patch of the cloth, like the title's. */}
          <div
            style={
              style.mode === "model" && style.model === "pattern"
                ? { background: style.background, padding: 10 }
                : undefined
            }
          >
            <Logo ink={style.ink} size={40} />
          </div>
        </div>
      )}
      <ImageTextures textures={style.textures} />
    </div>
  );
}
