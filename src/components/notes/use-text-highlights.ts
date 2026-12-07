"use client";

import { useEffect, useState } from "react";
import { rangeFromQuote } from "@/features/notes/anchor";
import type { Annotation } from "@/features/notes/types";

/** Bumps whenever `root`'s content changes (e.g. the body finished loading). */
export function useContentVersion(root: HTMLElement | null) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!root) return;
    const observer = new MutationObserver(() => setVersion((v) => v + 1));
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [root]);
  return version;
}

/** A note without a tab color is marked like a highlighter pen; `currentColor` would hide the text. */
export const MARKER = "oklch(0.9 0.16 95)";

let probe: CanvasRenderingContext2D | null | undefined;

/** Any CSS color (oklch, lab…) as sRGB bytes, through a 1px canvas; null if transparent or unsupported. */
function toRgb(css: string): [number, number, number] | null {
  probe ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!probe) return null;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#0000";
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  return a === 0 ? null : [r, g, b];
}

/** The color behind the text (first opaque ancestor) and the text's own color. */
function paperOf(root: HTMLElement) {
  const text = root.querySelector("p, li, h1, h2, h3") ?? root;
  const ink = getComputedStyle(text).color;
  for (let el: Element | null = text; el; el = el.parentElement) {
    const bg = getComputedStyle(el).backgroundColor;
    if (toRgb(bg)) return { bg, ink };
  }
  return { bg: null, ink };
}

/**
 * The color a marker paints under the text, and its strength when it is not
 * the paper-tone default (`--mark-mix`). On a paper of (nearly) the marker's
 * own color the tint would vanish, so it falls back to a light wash of the ink.
 */
export function markerInk(root: HTMLElement, color: string) {
  const { bg, ink } = paperOf(root);
  const mark = toRgb(color);
  const paper = bg ? toRgb(bg) : null;
  const close =
    mark &&
    paper &&
    Math.hypot(mark[0] - paper[0], mark[1] - paper[1], mark[2] - paper[2]) < 90;
  return close ? { color: ink, mix: "16%" } : { color, mix: undefined };
}

/**
 * Paints each anchored note over the text with the CSS Custom Highlight API,
 * so the document's HTML is never touched. Without browser support, nothing
 * is painted (the papers still work).
 */
export function useTextHighlights(
  root: HTMLElement | null,
  notes: Annotation[],
  version: number,
) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: repaint when the text changes
  useEffect(() => {
    if (!root || typeof CSS === "undefined" || !("highlights" in CSS)) return;
    const colors = [...new Set(notes.map((n) => n.color ?? MARKER))];
    const names = colors.map((_, i) => `note-${i}`);
    colors.forEach((color, i) => {
      const ranges = notes
        .filter((n) => (n.color ?? MARKER) === color && n.anchor)
        .map((n) => (n.anchor ? rangeFromQuote(root, n.anchor) : null))
        .filter((r): r is Range => r !== null);
      CSS.highlights.set(names[i], new Highlight(...ranges));
    });
    const style = document.createElement("style");
    style.textContent = colors
      .map((color, i) => {
        const fill = markerInk(root, color);
        return `::highlight(${names[i]}){background-color:color-mix(in oklab,${fill.color} ${fill.mix ?? "var(--mark-mix)"},transparent);color:inherit}`;
      })
      .join("\n");
    document.head.append(style);
    return () => {
      for (const name of names) CSS.highlights.delete(name);
      style.remove();
    };
  }, [root, notes, version]);
}
