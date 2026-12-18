import { useLayoutEffect, useRef, useState } from "react";
import {
  EAR_W,
  INDEX_TAB_W,
  INDEX_W,
  SINGLE_BELOW,
  SINGLE_W,
  SPREAD_W,
} from "./geometry";

/** Tailwind's `lg`, where the reading grid gets its side columns. */
const READING_FROM = 1024;

/** Real size laid out once; scaled as one piece to the stage width, filling its height. */
export function useFit(spineW: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{
    scale: number;
    height: number;
    single: boolean;
    /** The open index fits beside the folder. */
    roomy: boolean;
    /** The open index fits beside an open document. */
    reading: boolean;
  }>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const single = width < SINGLE_BELOW;
      const full = single ? SINGLE_W : SPREAD_W + spineW;
      // The index's tab sits at the screen's edge: keep the folder clear of it.
      const scale = Math.min(
        1,
        (single ? width : width - 2 * INDEX_TAB_W) / full,
      );
      const beside = (window.innerWidth - full * scale) / 2;
      // The folder's left ears are short of its edge; the tab may use that.
      const spare = EAR_W - INDEX_TAB_W;
      const roomy = !single && beside + spare >= INDEX_W + INDEX_TAB_W + 8;
      setFit({
        scale,
        height: height / scale,
        single,
        roomy,
        reading: window.innerWidth >= READING_FROM,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spineW]);
  return [ref, fit] as const;
}
