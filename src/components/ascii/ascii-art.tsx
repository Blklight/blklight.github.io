"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { AsciiScene } from "./notebook";

/** Under this many rows a drawing is only noise. */
const MIN_ROWS = 9;
const FRAME = 1000 / 24;

interface Props {
  scene: AsciiScene;
  /** One turn, in ms. */
  duration?: number;
  /** Rest between turns, in ms. */
  pause?: number;
  /** The text size sets how fine the drawing is. */
  className?: string;
}

/**
 * A drawing made of characters that fills its box. It stands still until the
 * card around it (`.group`) is hovered or focused; where nothing hovers, it
 * moves once when it comes into view. Reduced motion keeps it still.
 */
export function AsciiArt({
  scene,
  duration = 1600,
  pause = 700,
  className,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = box.current;
    const pre = text.current;
    if (!el || !pre) return;
    const host = el.closest(".group") ?? el;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let start = 0;
    let last = 0;
    let wanted = false;

    const draw = (turn: number) => {
      pre.textContent = rows < MIN_ROWS ? "" : scene(cols, rows, turn);
    };
    const tick = (now: number) => {
      start ||= now;
      const time = now - start;
      if (time >= duration) {
        if (last) draw(0);
        last = 0;
        // It never stops halfway: the pointer that leaves waits for the turn.
        if (!wanted) {
          raf = 0;
          return;
        }
        if (time >= duration + pause) start = now;
      } else if (now - last >= FRAME) {
        last = now;
        const t = time / duration;
        draw(t * t * (3 - 2 * t));
      }
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (raf || reduce.matches) return;
      start = 0;
      raf = requestAnimationFrame(tick);
    };

    const enter = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType === "touch")
        return;
      wanted = true;
      play();
    };
    const leave = () => {
      wanted = false;
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);

    const size = new ResizeObserver(() => {
      // Measured: at these sizes the browser may round a letter's width.
      pre.textContent = "0".repeat(100);
      cols = Math.floor(el.clientWidth / (pre.offsetWidth / 100));
      rows = Math.floor(el.clientHeight / pre.offsetHeight);
      if (!raf) draw(0);
    });
    size.observe(el);

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        play();
      },
      { threshold: 1 },
    );
    if (window.matchMedia("(hover: none)").matches) seen.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", enter);
      host.removeEventListener("focusout", leave);
    };
  }, [scene, duration, pause]);

  return (
    <div
      ref={box}
      aria-hidden
      className={cn(
        "flex min-h-0 flex-1 select-none items-end justify-center overflow-hidden text-[0.5rem]",
        className,
      )}
    >
      <pre
        ref={text}
        className="shrink-0 font-mono font-bold leading-[1.1] [font-variant-ligatures:none]"
      />
    </div>
  );
}
