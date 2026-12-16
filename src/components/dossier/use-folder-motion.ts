import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { TURN_MS } from "./stack-pose";

/** The cover is far enough open for sheets to turn onto it. */
const COVER_LANDS_MS = 600;

/**
 * Cover and sheets take turns, since neither can pass through the other: the
 * folder opens, then the pile turns to the current document; it closes only
 * after the turned sheets are back.
 */
export function useFolderMotion(isOpen: boolean, index: number) {
  const reduce = useReducedMotion();
  const [settled, setSettled] = useState(isOpen);
  const waits = settled !== isOpen && index > 0 && !reduce;
  useEffect(() => {
    if (settled === isOpen) return;
    if (!waits) {
      setSettled(isOpen);
      return;
    }
    const timer = setTimeout(
      () => setSettled(isOpen),
      isOpen ? COVER_LANDS_MS : TURN_MS,
    );
    return () => clearTimeout(timer);
  }, [isOpen, settled, waits]);
  return {
    coverOpen: isOpen || waits,
    pileIndex: isOpen && !waits ? index : 0,
  };
}
