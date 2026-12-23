"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { AsciiScene } from "./notebook";

/** Under this many rows a drawing is only noise. */
const MIN_ROWS = 12;
const FRAME = 1000 / 24;

interface Props {
  scene: AsciiScene;
  /** One loop, in ms. */
  duration?: number;
  /** The text size sets how fine the drawing is. */
  className?: string;
}

/**
 * A drawing made of characters that fills its box. It stands still until the
 * card around it (`.group`) is hovered or focused, and leans with the pointer;
 * where nothing hovers, it moves once when it comes into view. Reduced motion keeps it still.
 */
export function AsciiArt({ scene, duration = 3200, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const solid = useRef<HTMLPreElement>(null);
  const soft = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = box.current;
    const pre = solid.current;
    const under = soft.current;
    if (!el || !pre || !under) return;
    const host = el.closest(".group") ?? el;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    let wanted = false;
    let target: [number, number] = [0, 0];
    let look: [number, number] = [0, 0];

    const draw = () => {
      const frame = rows < MIN_ROWS ? null : scene(cols, rows, time, look);
      pre.textContent = frame?.solid ?? "";
      under.textContent = frame?.soft ?? "";
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const passed = now - last;
      if (passed < FRAME) return;
      last = now;
      // A tab that was hidden goes on from where it was.
      time += Math.min(passed, 100) / duration;
      const lag = target.map((to, i) => to - look[i]);
      look = [look[0] + lag[0] * 0.18, look[1] + lag[1] * 0.18];
      if (time >= 1) {
        time = wanted ? time % 1 : 1;
        // It never stops halfway: the pointer that leaves waits for the turn.
        if (!wanted && Math.hypot(...lag) < 0.01) {
          cancelAnimationFrame(raf);
          raf = 0;
          time = 0;
          look = [0, 0];
        }
      }
      draw();
    };
    const play = () => {
      if (raf || reduce.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const enter = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType === "touch")
        return;
      wanted = true;
      play();
    };
    const move = (event: Event) => {
      if (!(event instanceof PointerEvent) || event.pointerType === "touch")
        return;
      const { left, top, width, height } = host.getBoundingClientRect();
      target = [
        ((event.clientX - left) / width) * 2 - 1,
        ((event.clientY - top) / height) * 2 - 1,
      ];
    };
    const leave = () => {
      wanted = false;
      target = [0, 0];
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);

    const size = new ResizeObserver(() => {
      // Measured: at these sizes the browser may round a letter's width.
      // Both layers share the same box, so the other one must not stretch it.
      under.textContent = "";
      pre.textContent = "0".repeat(100);
      cols = Math.floor(el.clientWidth / (pre.offsetWidth / 100));
      rows = Math.floor(el.clientHeight / pre.offsetHeight);
      if (!raf) draw();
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
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", enter);
      host.removeEventListener("focusout", leave);
    };
  }, [scene, duration]);

  return (
    <div
      ref={box}
      aria-hidden
      className={cn(
        "flex min-h-0 flex-1 select-none items-end justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_12%,black_34%)] text-[0.4375rem]",
        className,
      )}
    >
      <div className="grid shrink-0 font-mono font-bold leading-[1.12] [font-variant-ligatures:none]">
        <pre ref={soft} className="font-mono opacity-55 [grid-area:1/1]" />
        <pre ref={solid} className="font-mono [grid-area:1/1]" />
      </div>
    </div>
  );
}
