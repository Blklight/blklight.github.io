import type { ReactNode } from "react";
import {
  CoverPart,
  type CoverPartData,
  type CoverPartName,
  JACKET_W,
} from "./cover-part";
import { BOOK_SPINE_W, COVER_H, COVER_W, type ResolvedCover } from "./style";

const PARTS: CoverPartName[] = ["back", "spine", "front"];

/**
 * The cover opened flat, as it goes to the printer: back, spine and front side
 * by side, scaled. `renderPart` lets the caller wrap each part (the desk makes
 * them buttons).
 */
export function Jacket({
  data,
  style,
  scale,
  renderPart,
}: {
  data: CoverPartData;
  style: ResolvedCover;
  scale: number;
  renderPart?: (part: CoverPartName, node: ReactNode) => ReactNode;
}) {
  return (
    <div
      className="relative shadow-xl"
      style={{ width: JACKET_W * scale, height: COVER_H * scale }}
    >
      <div
        className="absolute top-0 left-0 flex origin-top-left"
        style={{ transform: `scale(${scale})` }}
      >
        {PARTS.map((part) => {
          const node = (
            <div
              style={{
                width: part === "spine" ? BOOK_SPINE_W : COVER_W,
                height: COVER_H,
              }}
            >
              <CoverPart part={part} data={data} style={style} />
            </div>
          );
          return (
            <div key={part} className="relative">
              {renderPart ? renderPart(part, node) : node}
            </div>
          );
        })}
      </div>
    </div>
  );
}
