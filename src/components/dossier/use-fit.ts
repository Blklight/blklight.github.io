import { useLayoutEffect, useRef, useState } from "react";
import { SINGLE_BELOW, SINGLE_W, SPREAD_W } from "./geometry";

/** Real size laid out once; scaled as one piece to the stage width, filling its height. */
export function useFit(spineW: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{
    scale: number;
    height: number;
    single: boolean;
  }>();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const single = width < SINGLE_BELOW;
      const scale = Math.min(
        1,
        width / (single ? SINGLE_W : SPREAD_W + spineW),
      );
      setFit({ scale, height: height / scale, single });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spineW]);
  return [ref, fit] as const;
}
