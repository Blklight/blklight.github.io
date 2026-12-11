/**
 * Print textures: SVG filters that turn an image into ink and paper (black and
 * white) by thresholding its luminance against a tiled screen (lines, dots,
 * a Bayer matrix or noise). The ink colors come from chaining a cover filter
 * after it: `filter: url(#pt-lines) url(#if-duo-sepia)`. No canvas, no WebGL:
 * the browser runs the filter like any other, and the screen keeps its pixel
 * size, so a card and a full cover get the same line density.
 */

const svg = (body: string, w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${body}</svg>`,
  )}`;

// Each screen holds the value a pixel's luminance must beat to stay paper,
// stored inverted (1 − threshold) so the arithmetic below keeps alpha at 1.
const lines = (period: number) =>
  svg(
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="1" height="${period}" fill="url(#g)"/>`,
    1,
    period,
  );

const diagonal = (size: number, flip: boolean) =>
  svg(
    `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${flip ? size : 0}" y1="0" x2="${flip ? size - size / 4 : size / 4}" y2="${size / 4}" spreadMethod="reflect"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="${size}" height="${size}" fill="url(#g)"/>`,
    size,
    size,
  );

// 45° dot screen: a dot at the center and quarter dots at the corners.
const dots = (size: number) => {
  const r = size / 2;
  const at = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g)"/>`;
  return svg(
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient></defs><rect width="${size}" height="${size}" fill="#000"/>${at(r, r)}${at(0, 0)}${at(size, 0)}${at(0, size)}${at(size, size)}`,
    size,
    size,
  );
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (pixel: number) =>
  svg(
    BAYER.map((m, i) => {
      const v = Math.round(255 * (1 - (m + 0.5) / 16));
      return `<rect x="${(i % 4) * pixel}" y="${Math.floor(i / 4) * pixel}" width="${pixel}" height="${pixel}" fill="rgb(${v},${v},${v})"/>`;
    }).join(""),
    4 * pixel,
    4 * pixel,
  );

/** Luminance as gray, alpha 1, with a contrast push before the threshold. */
function Luma({ result, slope = 1.3 }: { result: string; slope?: number }) {
  return (
    <>
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 0 1"
      />
      <feComponentTransfer result={result}>
        <feFuncR type="linear" slope={slope} intercept={(1 - slope) / 2} />
        <feFuncG type="linear" slope={slope} intercept={(1 - slope) / 2} />
        <feFuncB type="linear" slope={slope} intercept={(1 - slope) / 2} />
      </feComponentTransfer>
    </>
  );
}

function Screen({
  href,
  w,
  h,
  result,
}: {
  href: string;
  w: number;
  h: number;
  result: string;
}) {
  return (
    <>
      <feImage
        href={href}
        x="0"
        y="0"
        width={w}
        height={h}
        preserveAspectRatio="none"
        result={`${result}-tile`}
      />
      <feTile in={`${result}-tile`} result={result} />
    </>
  );
}

/** Paper where luma + screen > 1; `edge` is the slope (low: soft, high: hard). */
function Threshold({
  luma,
  screen,
  edge,
  shift = 0,
  result,
}: {
  luma: string;
  screen: string;
  edge: number;
  shift?: number;
  result?: string;
}) {
  const intercept = 0.5 - 0.5 * edge;
  return (
    <>
      <feComposite
        in={luma}
        in2={screen}
        operator="arithmetic"
        k2="1"
        k3="1"
        k4={-0.5 + shift}
      />
      <feComponentTransfer result={result}>
        <feFuncR type="linear" slope={edge} intercept={intercept} />
        <feFuncG type="linear" slope={edge} intercept={intercept} />
        <feFuncB type="linear" slope={edge} intercept={intercept} />
        <feFuncA type="linear" slope="0" intercept="1" />
      </feComponentTransfer>
    </>
  );
}

/** Low-frequency noise for wavy, hand-cut lines. */
function Warp({
  input,
  freq,
  scale,
  luma,
  bend,
  result,
}: {
  input: string;
  freq: string;
  scale: number;
  luma: string;
  bend: number;
  result: string;
}) {
  return (
    <>
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq}
        numOctaves="2"
        seed="7"
        result={`${result}-noise`}
      />
      <feDisplacementMap
        in={input}
        in2={`${result}-noise`}
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
        result={`${result}-a`}
      />
      <feDisplacementMap
        in={`${result}-a`}
        in2={luma}
        scale={bend}
        xChannelSelector="R"
        yChannelSelector="R"
        result={result}
      />
    </>
  );
}

export const PRINT_TEXTURES = [
  {
    id: "engraving",
    name: "Gravura",
    note: "Linhas onduladas que engrossam no escuro e curvam com a forma",
  },
  {
    id: "woodcut",
    name: "Xilogravura",
    note: "Cortes grossos e orgânicos, borda dura",
  },
  { id: "hatch", name: "Hachura cruzada", note: "Duas camadas a 45°" },
  { id: "halftone", name: "Meio-tom", note: "Retícula de pontos a 45°" },
  { id: "riso", name: "Risograph", note: "Grão de estêncil e registro solto" },
  { id: "dither", name: "Dither", note: "Matriz Bayer 4×4" },
] as const;

export type PrintTextureId = (typeof PRINT_TEXTURES)[number]["id"];

export const textureUrl = (id: PrintTextureId) => `url(#pt-${id})`;

/** All print textures in one sprite. Mount once where they are used. */
export function PrintTextureDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="pointer-events-none absolute"
    >
      <defs>
        <filter
          id="pt-engraving"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" />
          <Screen href={lines(5)} w={1} h={5} result="s" />
          <Warp
            input="s"
            freq="0.002 0.006"
            scale={48}
            luma="l"
            bend={4}
            result="w"
          />
          <Threshold luma="l" screen="w" edge={5} />
        </filter>

        <filter
          id="pt-woodcut"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" slope={1.6} />
          <Screen href={lines(9)} w={1} h={9} result="s" />
          <Warp
            input="s"
            freq="0.012 0.03"
            scale={16}
            luma="l"
            bend={14}
            result="w"
          />
          <Threshold luma="l" screen="w" edge={30} />
        </filter>

        <filter
          id="pt-hatch"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" />
          <Screen href={diagonal(6, false)} w={6} h={6} result="a" />
          <Screen href={diagonal(6, true)} w={6} h={6} result="b" />
          <Threshold luma="l" screen="a" edge={6} shift={0.2} result="ta" />
          <Threshold luma="l" screen="b" edge={6} shift={-0.15} result="tb" />
          <feComposite in="ta" in2="tb" operator="arithmetic" k1="1" />
        </filter>

        <filter
          id="pt-halftone"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" />
          <Screen href={dots(8)} w={8} h={8} result="s" />
          <Threshold luma="l" screen="s" edge={8} />
        </filter>

        <filter
          id="pt-riso"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" slope={1.2} />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            seed="3"
          />
          <feColorMatrix
            type="matrix"
            values="3 0 0 0 -1  3 0 0 0 -1  3 0 0 0 -1  0 0 0 0 1"
            result="n"
          />
          <Threshold luma="l" screen="n" edge={4} result="a" />
          <feOffset in="l" dx="2" dy="1" result="l2" />
          <Threshold luma="l2" screen="n" edge={4} shift={0.12} result="b" />
          <feComposite in="a" in2="b" operator="arithmetic" k1="1" />
        </filter>

        <filter
          id="pt-dither"
          x="0"
          y="0"
          width="1"
          height="1"
          colorInterpolationFilters="sRGB"
        >
          <Luma result="l" />
          <Screen href={bayer(2)} w={8} h={8} result="s" />
          <Threshold luma="l" screen="s" edge={60} />
        </filter>
      </defs>
    </svg>
  );
}
