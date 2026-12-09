"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type * as React from "react";
import { useEffect } from "react";

const SCREEN_THEMES = ["dark", "book"];

/** Paper is light: printing always uses the light theme, whatever the screen shows. */
function usePrintInLight() {
  useEffect(() => {
    const root = document.documentElement;
    // null while not printing; beforeprint can fire twice before afterprint.
    let removed: string[] | null = null;
    const before = () => {
      if (removed) return;
      removed = SCREEN_THEMES.filter((c) => root.classList.contains(c));
      root.classList.remove(...removed);
    };
    const after = () => {
      if (!removed) return;
      root.classList.add(...removed);
      removed = null;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  usePrintInLight();
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
