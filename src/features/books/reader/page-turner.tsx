"use client";

import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { lastTurn, leavesFor, type PageMode } from "./paging";
import "./page-turner.css";

const TURN_MS = 1000;
/** Leaves stacked this far apart in depth, so the turned pile and the unread pile keep their order. */
const LEAF_DEPTH = 0.6;
/** Only leaves this close to the open one render their pages. */
const RENDER_WINDOW = 2;
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
/** A page at a time slides like the Oz e-book: quick, easing out. */
const SLIDE_MS = 450;
const SLIDE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface Drag {
  leaf: number;
  forward: boolean;
  startX: number;
  width: number;
  deg: number;
  active: boolean;
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/**
 * A book of leaves turning in 3D around the spine. `turn` is how many leaves
 * are turned; a change of one animates, a jump (contents, cover) cuts. Click
 * the right half to go on and the left to go back, or drag a page past 30%.
 * On a spread the closed book sits centred, as does the back once the last
 * page is read. With reduced motion nothing animates and dragging is off.
 * Ported from the owner's openzine-next magazine. A page at a time, pages
 * slide sideways instead (a single leaf flipping shows its blank back).
 */
export function PageTurner(props: {
  mode: PageMode;
  count: number;
  turn: number;
  onTurn: (turn: number) => void;
  pageW: number;
  pageH: number;
  renderPage: (page: number) => ReactNode;
  isCover?: (page: number) => boolean;
}) {
  return props.mode === "single" ? (
    <PageSlider {...props} />
  ) : (
    <LeafBook {...props} />
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

const fromControl = (target: EventTarget) =>
  !!(target as HTMLElement).closest?.("a,button,input,textarea,select");

function PageSlider({
  count,
  turn,
  onTurn,
  pageW,
  pageH,
  renderPage,
  isCover,
}: {
  count: number;
  turn: number;
  onTurn: (turn: number) => void;
  pageW: number;
  pageH: number;
  renderPage: (page: number) => ReactNode;
  isCover?: (page: number) => boolean;
}) {
  const reduced = useReducedMotion();
  const [dx, setDx] = useState<number | null>(null);
  const start = useRef<{ x: number; active: boolean } | null>(null);
  const dragged = useRef(false);
  /** Animate only one page at a time; a jump (contents, cover) cuts. */
  const [sliding, setSliding] = useState(false);
  const shown = useRef(turn);
  const step = turn - shown.current;

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = turn;
    if (Math.abs(turn - before) !== 1 || reduced) return;
    setSliding(true);
    const timer = setTimeout(() => setSliding(false), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [turn, reduced]);

  const animate = !reduced && dx === null && (sliding || Math.abs(step) === 1);
  // Neighbours wait just off screen: half the viewport past the page's centre.
  const stride = `(50vw + ${pageW / 2}px)`;

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (fromControl(e.target)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const next = turn + (e.clientX - rect.left >= rect.width / 2 ? 1 : -1);
    if (next >= 0 && next < count) onTurn(next);
  };

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || fromControl(e.target)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragged.current = false;
    start.current = { x: e.clientX, active: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    let d = e.clientX - s.x;
    if (!s.active && Math.abs(d) <= 6) return;
    s.active = true;
    dragged.current = true;
    // Past the first or last page the page resists.
    if ((d > 0 && turn <= 0) || (d < 0 && turn >= count - 1)) d *= 0.25;
    setDx(d);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    start.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (!s?.active || dx === null) return;
    setDx(null);
    const next = turn + (dx < 0 ? 1 : -1);
    if (Math.abs(dx) >= pageW * 0.3 && next >= 0 && next < count) onTurn(next);
    else {
      setSliding(true);
      setTimeout(() => setSliding(false), SLIDE_MS);
    }
  };

  const near = [turn - 1, turn, turn + 1].filter((p) => p >= 0 && p < count);
  return (
    <div className="relative" style={{ width: pageW, height: pageH }}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the reader turns pages from the keyboard on window; clicks are a pointer shortcut */}
      <div
        className="bt-book bt-slider"
        data-dragging={dx !== null ? "true" : undefined}
        onClick={onClick}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {near.map((page) => {
          const here = page === turn;
          return (
            <div
              key={page}
              className="bt-face"
              data-current={here ? "true" : undefined}
              data-cover={isCover?.(page) ? "true" : undefined}
              aria-hidden={here ? undefined : true}
              inert={!here}
              style={{
                transform: `translateX(calc(${page - turn} * ${stride} + ${dx ?? 0}px))`,
                transition: animate
                  ? `transform ${SLIDE_MS}ms ${SLIDE_EASE}`
                  : "none",
              }}
            >
              <div className="bt-surface background-texture">
                {renderPage(page)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LeafBook({
  mode,
  count,
  turn,
  onTurn,
  pageW,
  pageH,
  renderPage,
  isCover,
}: {
  mode: PageMode;
  count: number;
  turn: number;
  onTurn: (turn: number) => void;
  pageW: number;
  pageH: number;
  renderPage: (page: number) => ReactNode;
  isCover?: (page: number) => boolean;
}) {
  const leaves = leavesFor(mode, count);
  const last = lastTurn(mode, count);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const reduced = useReducedMotion();
  /** The leaf turning now and until when; it rides above the others. */
  const [turning, setTurning] = useState<number | null>(null);
  const shown = useRef({ turn, mode });
  const step = shown.current.mode === mode ? turn - shown.current.turn : 0;
  const animate = !reduced && Math.abs(step) === 1;

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = { turn, mode };
    if (before.mode !== mode || Math.abs(turn - before.turn) !== 1 || reduced)
      return;
    setTurning(Math.min(turn, before.turn));
    const timer = setTimeout(() => setTurning(null), TURN_MS);
    return () => clearTimeout(timer);
  }, [turn, mode, reduced]);

  const transition =
    (animate || turning !== null) && !reduced
      ? `transform ${TURN_MS}ms ${EASE}`
      : "none";

  const leafStyle = (leaf: number): CSSProperties => {
    const dragging = drag?.active && drag.leaf === leaf;
    const deg = dragging ? drag.deg : leaf < turn ? -180 : 0;
    let z =
      leaf >= turn
        ? leaves - 1 - (leaf - turn) + (leaf === turn ? 0.15 : 0)
        : leaves - 1 - (turn - 1 - leaf);
    const moving =
      turning === leaf || (animate && leaf === Math.min(turn, turn - step));
    if (moving || dragging) z = leaves + 2;
    // A page at a time, turned leaves leave the stage once they have flipped.
    const hidden = mode === "single" && leaf < turn && !moving && !dragging;
    return {
      transform: `translateZ(${z * LEAF_DEPTH}px) rotateY(${deg}deg)`,
      transition: dragging ? "none" : transition,
      visibility: hidden ? "hidden" : undefined,
    };
  };

  const faceOf = (leaf: number, side: "front" | "back") => {
    if (Math.abs(leaf - turn) > RENDER_WINDOW) return null;
    if (mode === "spread") {
      const page = side === "front" ? leaf * 2 : leaf * 2 + 1;
      return page < count ? page : null;
    }
    return side === "front" ? leaf : null;
  };

  const current = (leaf: number, side: "front" | "back") =>
    mode === "spread"
      ? side === "front"
        ? leaf === turn
        : leaf === turn - 1
      : side === "front" && leaf === turn;

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (fromControl(e.target)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const forward = e.clientX - rect.left >= rect.width / 2;
    const next = turn + (forward ? 1 : -1);
    if (next >= 0 && next <= last) onTurn(next);
  };

  const startDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || fromControl(e.target)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const forward = e.clientX - rect.left >= rect.width / 2;
    if (forward ? turn >= last : turn <= 0) return;
    const leaf = forward ? turn : turn - 1;
    dragged.current = false;
    dragRef.current = {
      leaf,
      forward,
      startX: e.clientX,
      width: rect.width,
      deg: forward ? 0 : -180,
      active: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    if (!d.active && Math.abs(dx) <= 6) return;
    dragged.current = true;
    const progress = clamp(d.forward ? -dx / d.width : dx / d.width, 0, 1);
    const next = {
      ...d,
      active: true,
      deg: d.forward ? -180 * progress : -180 + 180 * progress,
    };
    dragRef.current = next;
    setDrag(next);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    setDrag(null);
    if (e.currentTarget.hasPointerCapture?.(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d.active) return;
    const progress = d.forward
      ? clamp(-d.deg / 180, 0, 1)
      : clamp((d.deg + 180) / 180, 0, 1);
    if (progress >= 0.3) onTurn(turn + (d.forward ? 1 : -1));
    else {
      // Let it fall back with the turn's easing.
      setTurning(d.leaf);
      setTimeout(() => setTurning(null), TURN_MS);
    }
  };

  // On a spread the closed book (cover only) and the finished book (back only) sit centred.
  const shift =
    mode === "spread"
      ? turn === 0
        ? -pageW / 2
        : 2 * turn >= count
          ? pageW / 2
          : 0
      : 0;

  return (
    <div
      className="relative"
      style={
        {
          width: mode === "spread" ? 2 * pageW : pageW,
          height: pageH,
          "--bt-turn": `${TURN_MS}ms`,
        } as CSSProperties
      }
    >
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the reader turns pages from the keyboard on window; clicks are a pointer shortcut */}
      <div
        className="bt-book"
        data-dragging={drag?.active ? "true" : undefined}
        onClick={onClick}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="bt-leaves"
          style={{
            left: mode === "spread" ? pageW : 0,
            width: pageW,
            transform: `translateX(${shift}px)`,
            transition: reduced ? "none" : undefined,
          }}
        >
          {Array.from({ length: leaves }, (_, leaf) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: leaves are positions in the book
              key={leaf}
              className="bt-leaf"
              data-turning={turning === leaf ? "true" : undefined}
              style={leafStyle(leaf)}
            >
              {(["front", "back"] as const).map((side) => {
                const page = faceOf(leaf, side);
                const here = current(leaf, side);
                return (
                  <div
                    key={side}
                    className="bt-face"
                    data-side={side}
                    data-current={here ? "true" : undefined}
                    data-cover={
                      page !== null && isCover?.(page) ? "true" : undefined
                    }
                    aria-hidden={here ? undefined : true}
                    inert={!here}
                  >
                    <div className="bt-surface background-texture">
                      {page !== null && renderPage(page)}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
