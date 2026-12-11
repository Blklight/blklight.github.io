import { useEffect, useState } from "react";
import type { PageMode } from "./paging";

/** What the reader remembers between visits: place, page mode, text size. */
export interface Place {
  chapterId: string;
  fraction: number;
}

export type ModePref = "auto" | PageMode;

export const placeKey = (bookId: string) => `book-place:${bookId}`;
export const MODE_KEY = "book-mode";
export const TEXT_KEY = "book-text";
export const TEXT_SCALES = [0.9, 1, 1.15, 1.3, 1.5, 1.75];

export function readPlace(bookId: string): Place | null {
  try {
    const raw = localStorage.getItem(placeKey(bookId));
    return raw ? (JSON.parse(raw) as Place) : null;
  } catch {
    return null;
  }
}

export function readTextScale(): number {
  try {
    const value = Number(localStorage.getItem(TEXT_KEY));
    return TEXT_SCALES.includes(value) ? value : 1;
  } catch {
    return 1;
  }
}

export function readModePref(): ModePref {
  try {
    const value = localStorage.getItem(MODE_KEY);
    return value === "single" || value === "spread" ? value : "auto";
  } catch {
    return "auto";
  }
}

/** Page mode and text size, read after mount (localStorage) and saved on change. */
export function useReaderPrefs() {
  const [pref, setPref] = useState<ModePref>("auto");
  const [textScale, setTextScale] = useState(1);
  useEffect(() => {
    setPref(readModePref());
    setTextScale(readTextScale());
  }, []);

  const setMode = (next: PageMode) => {
    setPref(next);
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {}
  };

  const scaleAt = TEXT_SCALES.indexOf(textScale);
  const changeText = (step: number) => {
    const next = TEXT_SCALES[scaleAt + step];
    if (next === undefined) return;
    setTextScale(next);
    try {
      localStorage.setItem(TEXT_KEY, String(next));
    } catch {}
  };

  return { pref, setMode, textScale, scaleAt, changeText };
}
