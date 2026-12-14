import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
} from "react";
import { type BoardView, zoomAt } from "./board-math";

/** Escape closes the board (unless a note is open) and the page behind stops scrolling. */
export function useBoardOverlay(onClose: () => void, noteOpen: boolean) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !noteOpen) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, noteOpen]);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);
}

/** Wheel pans the board; ctrl/⌘ + wheel (or pinch) zooms around the pointer. */
export function useWheelPanZoom(
  boardRef: RefObject<HTMLDivElement | null>,
  setView: Dispatch<SetStateAction<BoardView>>,
) {
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey)
        setView((v) =>
          zoomAt(
            v,
            Math.exp(-e.deltaY / 300),
            e.clientX - rect.left,
            e.clientY - rect.top,
          ),
        );
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [boardRef, setView]);
}
