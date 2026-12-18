"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, use } from "react";
import {
  ExercisesFiled,
  PracticeBlock,
  PracticeContext,
} from "@/components/tutorial/practice-entry";
import { playable } from "@/features/tutorial/draft";
import { ExercisesNode } from "@/features/tutorial/exercises-node";
import { useExercises } from "@/features/tutorial/queries";
import { cn } from "@/lib/utils";

/** The reader's own block, with a way to take it out of the text. */
function ExercisesView({ node, deleteNode, selected }: NodeViewProps) {
  const t = useTranslations("exercises.editor");
  const exercises = use(PracticeContext)?.exercises;
  const exerciseId = node.attrs.exerciseId as string | null;
  const found = exerciseId
    ? exercises?.some((e) => e.id === exerciseId)
    : !!exercises?.length;
  return (
    <NodeViewWrapper
      contentEditable={false}
      data-exercises={exerciseId ?? ""}
      data-drag-handle
      className={cn(
        "relative cursor-grab rounded-xs outline-offset-8",
        selected && "outline-2 outline-foreground",
      )}
    >
      {found ? (
        <PracticeBlock exerciseId={exerciseId} />
      ) : (
        <ExercisesFiled>
          <span className="text-sm">
            {exercises
              ? t(exerciseId ? "blockGone" : "blockEmpty")
              : t("loading")}
          </span>
        </ExercisesFiled>
      )}
      <button
        type="button"
        aria-label={t("unplace")}
        title={t("unplace")}
        onClick={deleteNode}
        className="absolute top-0.5 right-0 grid size-7 cursor-pointer place-items-center rounded-xs outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground"
      >
        <X aria-hidden className="size-4" />
      </button>
    </NodeViewWrapper>
  );
}

const ExercisesWithView = ExercisesNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(ExercisesView);
  },
});

/** What a tutorial's editor has and no other document's does. */
export const TUTORIAL_EXTENSIONS = [ExercisesWithView];

/** Gives the blocks in the text their exercises. */
export function ExercisesInText({
  documentId,
  open,
  onOpen,
  children,
}: {
  /** Undefined for other documents and for a tutorial not saved yet. */
  documentId: string | undefined;
  open: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  const { data } = useExercises(documentId ?? "", !!documentId);
  return (
    <PracticeContext
      value={{
        // Whether the author solved it says nothing to them here.
        exercises: documentId
          ? data && playable(data).map((e) => ({ ...e, solved: false }))
          : [],
        current: open ? "" : null,
        toggle: onOpen,
      }}
    >
      {children}
    </PracticeContext>
  );
}
