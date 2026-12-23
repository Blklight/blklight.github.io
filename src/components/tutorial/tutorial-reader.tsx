"use client";

import type { ComponentProps } from "react";
import { ArticleReader } from "@/components/notes/article-reader";
import type { ExerciseBlock } from "@/features/tutorial/blocks";
import { PracticeContext } from "./practice-entry";
import { TutorialPanel } from "./tutorial-panel";
import { useExercisesColumn } from "./use-exercises-column";

/** A tutorial: the text reads as any article, and the blocks in it (`PracticeBlock`) open its exercises beside it. */
export function TutorialReader({
  exercises,
  blocks,
  onSubmit,
  onClear,
  signInHref,
  assessment,
  children,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<
    ComponentProps<typeof TutorialPanel>,
    "current" | "title" | "onGo" | "onClose" | "assessment"
  > & {
    /** The blocks in the text, in its order. */
    blocks: ExerciseBlock[];
    /** Set when the tutorial is worth a grade. */
    assessment?: { documentId: string; percent: number | null };
  }) {
  const { current, shown, title, go, toggle, close, paper } =
    useExercisesColumn(exercises, blocks);

  return (
    <PracticeContext value={{ exercises, blocks, current, toggle, assessment }}>
      <ArticleReader
        {...reader}
        side={
          current !== null &&
          shown.length > 0 && (
            <TutorialPanel
              exercises={shown}
              title={title}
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
