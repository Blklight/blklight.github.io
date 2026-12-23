"use client";

import { type ReactNode, useEffect, useEffectEvent, useMemo } from "react";
import { createPortal } from "react-dom";
import { blocksInContent } from "@/features/tutorial/blocks";
import { useTutorialExercises } from "@/features/tutorial/use-tutorial-exercises";
import type { DocumentFull } from "@/types/api.types";
import { PracticeContext } from "./practice-entry";
import { TutorialPanel } from "./tutorial-panel";
import { useExercisesColumn } from "./use-exercises-column";

interface Props {
  document: DocumentFull;
  /** The reader's address, to come back to after signing in. */
  path: string;
  /** Where the open exercise goes, somewhere outside the text. */
  slot: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
  /** The paper. */
  children: ReactNode;
}

/** A document read inside something else (a trail, the notebook): a tutorial's exercises open in the place given. */
export function WithExercises(props: Props) {
  return props.document.typeName === "tutorial" &&
    props.document.exercises?.length ? (
    <Exercises {...props} />
  ) : (
    props.children
  );
}

function Exercises({ document, path, slot, onOpenChange, children }: Props) {
  const inText = useMemo(
    () => blocksInContent(document.content),
    [document.content],
  );
  const answers = useTutorialExercises(
    document.id,
    path,
    document.exercises,
    document.isAssessment,
    inText,
  );
  const { exercises, blocks, assessment } = answers;
  const { current, shown, title, go, toggle, close, paper } =
    useExercisesColumn(exercises, blocks, onOpenChange);
  // Another document may take this one's place with the exercises still open.
  const left = useEffectEvent(() => onOpenChange(false));
  useEffect(() => () => left(), []);

  return (
    <PracticeContext value={{ exercises, blocks, current, toggle, assessment }}>
      <div ref={paper}>{children}</div>
      {slot &&
        current !== null &&
        shown.length > 0 &&
        createPortal(
          <TutorialPanel
            {...answers}
            exercises={shown}
            title={title}
            current={current}
            onGo={go}
            onClose={close}
          />,
          slot,
        )}
    </PracticeContext>
  );
}
