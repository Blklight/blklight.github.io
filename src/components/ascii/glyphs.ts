/** Each character is matched by its shape: how much ink falls in 2 columns by 4 rows of its cell. */
export const SUB_COLS = 2;
export const SUB_ROWS = 4;

/**
 * Ink from 0 to 9 in each part of the cell, row by row, measured on JetBrains
 * Mono Bold with a line height of 1.12.
 */
const COVERAGE =
  " 00000000 .00001111 ,00001151 :00221111 ;00221151 '11220000 `21000000 \"22440000 -00113300 _00000055 =00444400 +00336600 *00555500 /04155140 \\40511504 |22333322 (14616114 )41161641 <00355500 >00534500 [43606043 ]34161634 {05343506 }50435360 !11332211 ?32274120 i12433634 l40615304 r00666120 c00557322 v00446611 x00556622 J13074732 L20607233 T44443311 Y22663411 o00557722 s00545733 C33737322 X22666622 0033777722 8833777722 #11787711 %42845913 &32729933 B42877732 @33688863 $34955933 M33996622 W33988822 N32966922 H22887722";

const GLYPHS = [...COVERAGE.matchAll(/(.)(\d{8})(?: |$)/g)].map(
  ([, char, ink]) => ({ char, ink: [...ink].map(Number) }),
);

const LEVELS = 10;
const known = new Map<number, string>();

/** The character that looks most like these 8 parts, each with ink from 0 to 1. */
export function glyphFor(parts: number[]): string {
  let key = 0;
  for (const part of parts)
    key = key * LEVELS + Math.round(Math.min(1, part) * (LEVELS - 1));
  let char = known.get(key);
  if (char === undefined) {
    let best = Infinity;
    char = " ";
    for (const glyph of GLYPHS) {
      let miss = 0;
      for (let i = 0; i < parts.length; i++)
        miss += (Math.min(1, parts[i]) * 9 - glyph.ink[i]) ** 2;
      if (miss < best) {
        best = miss;
        char = glyph.char;
      }
    }
    known.set(key, char);
  }
  return char;
}
