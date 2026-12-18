"use client";

import {
  type ComponentProps,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArticleReader } from "@/components/notes/article-reader";
import { ExercisesPanel } from "./exercises-panel";
import { PracticeContext } from "./practice-entry";

/**
 * A tutorial: the text reads as any article, and the entries on its paper (`PracticeButton`,
 * `PracticeBlock`) open its exercises beside it. The text stays
 * mounted, so opening and closing keeps the place and the highlights.
 */
export function TutorialReader({
  exercises,
  onSubmit,
  signInHref,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<ComponentProps<typeof ExercisesPanel>, "onClose">) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    trigger.current = event.currentTarget;
    setOpen(!open);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <PracticeContext value={{ exercises, open, toggle }}>
      <ArticleReader
        {...reader}
        side={
          open && (
            <ExercisesPanel
              exercises={exercises}
              onSubmit={onSubmit}
              signInHref={signInHref}
              onClose={close}
            />
          )
        }
      />
    </PracticeContext>
  );
}
