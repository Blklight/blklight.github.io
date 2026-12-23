import {
  type MouseEvent,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  type ExerciseBlock,
  exercisesOf,
  REST_BLOCK,
} from "@/features/tutorial/blocks";
import type { PlayableExercise } from "@/types/api/exercises";

/** What the reader is looking at: the first block of the paper still under the navbar. */
function blockInView(paper: HTMLElement) {
  const blocks = paper.querySelectorAll<HTMLElement>(
    "p, h1, h2, h3, h4, h5, h6, li, pre, img, button",
  );
  for (const block of blocks) {
    const { top, bottom } = block.getBoundingClientRect();
    if (bottom > 80) return { block, top };
  }
  return null;
}

/**
 * The exercise open beside a tutorial's text, if any. The text stays mounted: opening and closing keeps the place,
 * the highlights, and gives the focus back to the block that was used.
 */
export function useExercisesColumn(
  exercises: PlayableExercise[],
  blocks: ExerciseBlock[],
  /** Called together with the change, for a layout that lives further up. */
  onOpenChange?: (open: boolean) => void,
) {
  const [current, setCurrent] = useState<string | null>(null);
  const open = current !== null;
  const trigger = useRef<HTMLElement | null>(null);
  const paper = useRef<HTMLDivElement>(null);
  const place = useRef<ReturnType<typeof blockInView>>(null);
  const giveFocusBack = useRef(false);

  const show = (id: string | null) => {
    place.current = paper.current && blockInView(paper.current);
    setCurrent(id);
    onOpenChange?.(id !== null);
  };
  useLayoutEffect(() => {
    // The paper changes width with the column, so its text wraps anew: keep the same block where it was.
    if (place.current) {
      const { block, top } = place.current;
      window.scrollBy({
        top: block.getBoundingClientRect().top - top,
        behavior: "instant",
      });
    }
    // Only now: the text may have been inert until this change.
    if (!open && giveFocusBack.current)
      trigger.current?.focus({ preventScroll: true });
    giveFocusBack.current = false;
  }, [open]);

  const toggle = (
    block: ExerciseBlock,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    trigger.current = event.currentTarget;
    const inside = exercisesOf(block, exercises, blocks);
    if (inside.some((e) => e.id === current)) return show(null);
    show((inside.find((e) => !e.solved) ?? inside[0]).id);
  };
  const close = () => {
    giveFocusBack.current = true;
    show(null);
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    close();
  });
  useEffect(() => {
    if (!open) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const block =
    blocks.find((b) => current !== null && b.ids?.includes(current)) ??
    REST_BLOCK;

  return {
    current,
    /** What goes beside the text: only the exercises of the block that was opened. */
    shown: open ? exercisesOf(block, exercises, blocks) : [],
    title: block.title || undefined,
    go: setCurrent,
    toggle,
    close,
    paper,
  };
}
