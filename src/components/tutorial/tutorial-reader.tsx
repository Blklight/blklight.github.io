"use client";

import {
  type ComponentProps,
  type MouseEvent,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ArticleReader } from "@/components/notes/article-reader";
import { ExercisesPanel } from "./exercises-panel";
import { PracticeContext } from "./practice-entry";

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
 * A tutorial: the text reads as any article, and the blocks in it (`PracticeBlock`) open its exercises beside it. The text stays
 * mounted, so opening and closing keeps the place and the highlights.
 */
export function TutorialReader({
  exercises,
  onSubmit,
  signInHref,
  children,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<ComponentProps<typeof ExercisesPanel>, "current" | "onGo" | "onClose">) {
  const [current, setCurrent] = useState<string | null>(null);
  const open = current !== null;
  const trigger = useRef<HTMLElement | null>(null);
  const paper = useRef<HTMLDivElement>(null);
  const place = useRef<ReturnType<typeof blockInView>>(null);

  const show = (id: string | null) => {
    place.current = paper.current && blockInView(paper.current);
    setCurrent(id);
  };
  // The paper changes width with the column, so its text wraps anew: keep the same block where it was.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the column opens or closes
  useLayoutEffect(() => {
    if (!place.current) return;
    const { block, top } = place.current;
    window.scrollBy({
      top: block.getBoundingClientRect().top - top,
      behavior: "instant",
    });
  }, [open]);

  const toggle = (
    exerciseId: string | null,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    trigger.current = event.currentTarget;
    if (exerciseId ? current === exerciseId : open) return show(null);
    show(exerciseId ?? (exercises.find((e) => !e.solved) ?? exercises[0]).id);
  };
  const close = () => {
    show(null);
    trigger.current?.focus({ preventScroll: true });
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && !event.defaultPrevented) close();
  });
  useEffect(() => {
    if (!open) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <PracticeContext value={{ exercises, current, toggle }}>
      <ArticleReader
        {...reader}
        side={
          open &&
          exercises.length > 0 && (
            <ExercisesPanel
              exercises={exercises}
              current={current}
              onGo={setCurrent}
              onSubmit={onSubmit}
              signInHref={signInHref}
              onClose={close}
            />
          )
        }
      >
        <div ref={paper}>{children}</div>
      </ArticleReader>
    </PracticeContext>
  );
}
