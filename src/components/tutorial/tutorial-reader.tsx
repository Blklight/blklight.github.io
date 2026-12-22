"use client";

import type { ComponentProps } from "react";
import { ArticleReader } from "@/components/notes/article-reader";
import { ExercisesPanel } from "./exercises-panel";
import { PracticeContext } from "./practice-entry";
import { useExercisesColumn } from "./use-exercises-column";

/** A tutorial: the text reads as any article, and the blocks in it (`PracticeBlock`) open its exercises beside it. */
export function TutorialReader({
  exercises,
  onSubmit,
  onClear,
  signInHref,
  children,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<ComponentProps<typeof ExercisesPanel>, "current" | "onGo" | "onClose">) {
  const { current, go, toggle, close, paper } = useExercisesColumn(exercises);

  return (
    <PracticeContext value={{ exercises, current, toggle }}>
      <ArticleReader
        {...reader}
        side={
          current !== null &&
          exercises.length > 0 && (
            <ExercisesPanel
              exercises={exercises}
              current={current}
              onGo={go}
              onSubmit={onSubmit}
              onClear={onClear}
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
