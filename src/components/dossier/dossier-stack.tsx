"use client";

import { useReducedMotion } from "motion/react";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import type { DossierSheetData } from "@/features/dossier/types";
import { LAYER, PANEL_PAD_X } from "./geometry";
import { EASE, sheetPose, TURN_MS } from "./stack-pose";

const STEP = 1.5;
const VELOCITY_WINDOW = 100;
const FLICK_VELOCITY = 0.3;

const SHADOW = {
  top: "0 1px 1px rgb(0 0 0 / 0.2), 4px 8px 18px -4px rgb(0 0 0 / 0.35)",
  under: "0 1px 1px rgb(0 0 0 / 0.25), 0 2px 4px rgb(0 0 0 / 0.12)",
};

/** Where a sheet is right now, even halfway through a turn; the turn it was in stops there. */
function grab(root: HTMLElement, i: number): number | undefined {
  const el = root.querySelector<HTMLElement>(`[data-sheet="${i}"]`);
  if (!el) return undefined;
  const turn = Number.parseFloat(
    getComputedStyle(el).getPropertyValue("--turn"),
  );
  for (const animation of el.getAnimations?.() ?? []) animation.cancel();
  return Number.isFinite(turn) ? turn : undefined;
}

/**
 * The folder's sheets, read like a book: going on turns the top sheet on the
 * spine and leaves it face down on the open cover; going back turns the last
 * one over again. A drag turns the sheet with the pointer, and past a distance
 * or with a flick it goes on by itself. Dragging never closes the folder. At
 * `index === sheets.length` every sheet is turned and the folder's back
 * (`bottom`) shows.
 */
export function DossierStack<T>({
  sheets,
  index,
  onNext,
  onPrev,
  renderSheet,
  renderBack,
  renderEar,
  bottom,
  ears,
  width,
  spine = 0,
  style,
}: {
  sheets: DossierSheetData<T>[];
  index: number;
  onNext: () => void;
  onPrev: () => void;
  renderSheet: (sheet: DossierSheetData<T>, index: number) => ReactNode;
  /** The sheet's other side; only the last one turned takes the pointer. */
  renderBack: (sheet: DossierSheetData<T>, index: number) => ReactNode;
  bottom: ReactNode;
  /** What sticks out of a sheet, on each of its faces: part of it in every move. */
  renderEar?: (
    sheet: DossierSheetData<T>,
    index: number,
    side: "left" | "right",
  ) => ReactNode;
  /** The ears' buttons, over the sheets (a drag may start on them); `isDrawn` tells which sheets are there. */
  ears?: (isDrawn: (index: number) => boolean) => ReactNode;
  /** Unscaled sheet width, for thresholds. */
  width: number;
  /** Spine width: turned sheets pivot on its middle, mirroring onto the open cover. */
  spine?: number;
  /** The sheets' place in the folder. */
  style?: CSSProperties;
}) {
  const turnOrigin = `-${PANEL_PAD_X + spine / 2}px 50%`;
  /** `lift`: how far from its rest the sheet was when grabbed, in degrees. */
  const [drag, setDrag] = useState<{ x: number; lift: number }>();
  const start = useRef<{
    x: number;
    y: number;
    axis: "x" | "y" | null;
    id: number;
    scale: number;
    /** The sheet in hand and its `lift`. */
    sheet?: number;
    lift: number;
  } | null>(null);
  const samples = useRef<Array<[number, number]>>([]);
  const suppressClick = useRef(false);
  const [seen, setSeen] = useState({ index, from: index });
  if (seen.index !== index) setSeen({ index, from: seen.index });
  const from = seen.from;
  const reduce = useReducedMotion();
  const canNext = index < sheets.length;
  const canPrev = index > 0;
  const dx = drag?.x ?? 0;
  const pull = dx < 0 ? (canNext ? dx : 0) : canPrev ? dx : 0;

  const end = (commit: boolean, at: number) => {
    const s = start.current;
    start.current = null;
    setDrag(undefined);
    if (!s || s.axis !== "x") return;
    suppressClick.current = true;
    setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    const recent = samples.current.filter(([t]) => at - t <= VELOCITY_WINDOW);
    const distance = samples.current.at(-1)?.[1] ?? dx;
    const [t0, x0] = recent[0] ?? [at, distance];
    const [t1, x1] = recent.at(-1) ?? [at, distance];
    const velocity = recent.length > 1 ? (x1 - x0) / Math.max(1, t1 - t0) : 0;
    const far = Math.abs(distance) > Math.max(40, width * 0.12);
    const flick =
      Math.abs(distance) > 16 &&
      Math.abs(velocity) > FLICK_VELOCITY &&
      Math.sign(velocity) === Math.sign(distance);
    if (!commit || !(far || flick)) return;
    if (distance < 0 && canNext) onNext();
    else if (distance > 0 && canPrev) onPrev();
  };

  const progress = Math.min(1, Math.abs(pull) / (width * 1.2));
  /** The sheet under the pointer: the top one going on, the last turned one going back. */
  const dragged = pull < 0 ? index : pull > 0 ? index - 1 : -1;
  const dragTurn =
    (pull < 0 ? -180 * progress : -180 * (1 - progress)) +
    (drag?.lift ?? 0) * (1 - progress);

  return (
    <div
      className="absolute touch-pan-y select-none"
      style={style}
      onPointerDown={(e) => {
        if (
          e.button !== 0 ||
          (e.target as HTMLElement).closest(
            "input, textarea, select, form, [data-no-drag]",
          )
        )
          return;
        const rect = e.currentTarget.getBoundingClientRect();
        start.current = {
          x: e.clientX,
          y: e.clientY,
          axis: null,
          id: e.pointerId,
          scale: rect.width / e.currentTarget.offsetWidth || 1,
          lift: 0,
        };
        samples.current = [];
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        // Let go where this could not hear it: the sheet must not stay in hand.
        if (e.buttons === 0) {
          end(false, e.timeStamp);
          return;
        }
        const x = (e.clientX - s.x) / s.scale;
        const y = (e.clientY - s.y) / s.scale;
        if (!s.axis && (Math.abs(x) > 8 || Math.abs(y) > 8)) {
          s.axis = Math.abs(x) > Math.abs(y) * 0.8 ? "x" : "y";
          if (s.axis === "x") {
            try {
              e.currentTarget.setPointerCapture(s.id);
            } catch {
              /* pointer already released */
            }
          }
        }
        if (s.axis === "x") {
          const now = e.timeStamp;
          samples.current = [
            ...samples.current.filter(([t]) => now - t <= VELOCITY_WINDOW),
            [now, x],
          ];
          const sheet = x < 0 ? index : index - 1;
          if (sheet !== s.sheet) {
            const rest = x < 0 ? 0 : -180;
            s.sheet = sheet;
            s.lift = (grab(e.currentTarget, sheet) ?? rest) - rest;
          }
          setDrag({ x, lift: s.lift });
        }
      }}
      onPointerUp={(e) => end(true, e.timeStamp)}
      onPointerCancel={(e) => end(false, e.timeStamp)}
      onClickCapture={(e) => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="absolute inset-0">{bottom}</div>
      {sheets.map((sheet, i) => {
        const pose = sheetPose(i, index, from);
        if (!pose) return null;
        const { top, turned, wasTurned, fresh } = pose;
        const held = i === dragged;
        // The pile rises as its top sheet leaves.
        const depth =
          pull < 0 && i > index
            ? Math.max(0, pose.depth - progress)
            : pose.depth;
        const turn = held ? dragTurn : turned ? -180 : 0;
        // Whole pixels: half of one blurs the ears.
        const sink = Math.round(depth * STEP);
        const live = top || i === index - 1;
        return (
          <div
            key={sheet.id}
            data-sheet={i}
            aria-hidden={live ? undefined : true}
            inert={live ? undefined : true}
            className="dossier-turning absolute inset-0 [transform-style:preserve-3d] motion-reduce:!transition-none"
            style={
              {
                "--turn": turn,
                "--from": wasTurned ? -180 : 0,
                "--z-pile": LAYER.pile - i,
                "--z-turned": LAYER.turned + i,
                "--sink-x": `${turn < -90 ? -sink : sink}px`,
                "--sink-y": `${sink}px`,
                translate: "var(--sink-x) var(--sink-y)",
                transformOrigin: turnOrigin,
                animation: reduce
                  ? live && from !== index
                    ? "dossier-fade 180ms ease-out"
                    : undefined
                  : fresh
                    ? `dossier-turn ${TURN_MS}ms ${EASE}`
                    : undefined,
                transition: held ? "none" : `--turn ${TURN_MS}ms ${EASE}`,
              } as CSSProperties
            }
          >
            <div
              aria-hidden={top ? undefined : true}
              inert={top ? undefined : true}
              className="absolute inset-0 [backface-visibility:hidden]"
              style={{ boxShadow: top ? SHADOW.top : SHADOW.under }}
            >
              <div
                className="absolute inset-0 transition-[filter] duration-700"
                style={{
                  filter: `brightness(${1 - (turned ? 0 : depth) * 0.035})`,
                }}
              >
                {renderSheet(sheet, i)}
              </div>
              {renderEar?.(sheet, i, "right")}
              {top && canNext && (
                // A pointer shortcut; the folder's own buttons and the arrow keys do the same.
                <button
                  type="button"
                  aria-hidden
                  tabIndex={-1}
                  onClick={onNext}
                  className="dossier-corner"
                />
              )}
            </div>
            <div
              aria-hidden={turned ? undefined : true}
              inert={turned ? undefined : true}
              className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"
              style={{ boxShadow: SHADOW.under }}
            >
              <div
                className="absolute inset-0 transition-[filter] duration-700"
                style={{
                  filter: `brightness(${1 - (turned ? depth : 0) * 0.035})`,
                }}
              >
                {renderBack(sheet, i)}
              </div>
              {renderEar?.(sheet, i, "left")}
            </div>
          </div>
        );
      })}
      {ears?.((i) => sheetPose(i, index, from) !== null)}
    </div>
  );
}
