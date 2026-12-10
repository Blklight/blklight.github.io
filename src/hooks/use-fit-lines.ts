"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Clamps a line-clamped flex item to the whole lines that fit its shrunk height,
 * so a fixed-height card never cuts text mid-line. The element needs `min-h-0`
 * and a `line-clamp-*` class (the most lines it may show).
 */
export function useFitLines<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      el.style.removeProperty("-webkit-line-clamp");
      const css = getComputedStyle(el);
      const max = Number.parseInt(css.webkitLineClamp, 10) || Infinity;
      const lineHeight =
        Number.parseFloat(css.lineHeight) ||
        Number.parseFloat(css.fontSize) * 1.2;
      if (el.scrollHeight <= el.clientHeight + 1) return;
      const lines = Math.max(1, Math.floor((el.clientHeight + 1) / lineHeight));
      if (lines < max)
        el.style.setProperty("-webkit-line-clamp", String(lines));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, []);
  return ref;
}
