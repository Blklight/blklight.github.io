"use client";

import type { ComponentProps } from "react";
import { ArticleReader } from "@/components/notes/article-reader";
import { PracticeContext } from "./practice-entry";
import { TutorialPanel } from "./tutorial-panel";
import { useExercisesColumn } from "./use-exercises-column";

/** A tutorial: the text reads as any article, and the blocks in it (`PracticeBlock`) open its exercises beside it. */
export function TutorialReader({
  exercises,
  onSubmit,
  onClear,
  signInHref,
  assessment,
  children,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<
    ComponentProps<typeof TutorialPanel>,
    "current" | "onGo" | "onClose" | "assessment"
  > & {
    /** Set when the tutorial is worth a grade. */
    assessment?: { documentId: string; percent: number | null };
  }) {
  const { current, go, toggle, close, paper } = useExercisesColumn(exercises);

  return (
    <PracticeContext value={{ exercises, current, toggle, assessment }}>
      <ArticleReader
        {...reader}
        side={
          current !== null &&
          exercises.length > 0 && (
            <TutorialPanel
              exercises={exercises}
              current={current}
              onGo={go}
              onSubmit={onSubmit}
              onClear={onClear}
              signInHref={signInHref}
              assessment={assessment}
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
