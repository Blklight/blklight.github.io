"use client";

import { useQuery } from "@tanstack/react-query";
import {
  type Editor,
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditorState,
} from "@tiptap/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, use } from "react";
import {
  ExercisesFiled,
  exerciseText,
  PracticeBlock,
  PracticeContext,
} from "@/components/tutorial/practice-entry";
import { getMyDocumentById } from "@/features/documents/api";
import { documentKeys } from "@/features/documents/queries";
import { playable } from "@/features/tutorial/draft";
import {
  ExercisesNode,
  placedExercises,
} from "@/features/tutorial/exercises-node";
import { inTextOrder } from "@/features/tutorial/order";
import { useExercises } from "@/features/tutorial/queries";
import { cn } from "@/lib/utils";

/** The reader's own block, with a way to take it out of the text. */
function ExercisesView({ node, deleteNode, selected }: NodeViewProps) {
  const t = useTranslations("exercises.editor");
  const ta = useTranslations("assessment");
  const practice = use(PracticeContext);
  const exercises = practice?.exercises;
  const exerciseId = node.attrs.exerciseId as string | null;
  const index = exercises?.findIndex((e) => e.id === exerciseId) ?? -1;
  const question = practice?.assessment && exercises?.[index];
  const found = exerciseId ? index >= 0 : !!exercises?.length;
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
      {question ? (
        <ExercisesFiled tab={ta("goTo", { n: index + 1 })}>
          <div className="text-lg font-bold leading-snug">
            {exerciseText(question)}
          </div>
          <div className="mt-3 text-xs">{t("questionHidden")}</div>
        </ExercisesFiled>
      ) : found ? (
        <PracticeBlock exerciseId={exerciseId} />
      ) : (
        <ExercisesFiled>
          <span className="text-sm">
            {exercises
              ? t(
                  !exerciseId
                    ? "blockEmpty"
                    : practice.assessment
                      ? "blockHidden"
                      : "blockGone",
                )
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

/**
 * Gives the blocks in the text their exercises. With none that the reader sees, shows the one they get at the end.
 */
export function ExercisesInText({
  editor,
  documentId,
  open,
  onOpen,
  children,
}: {
  editor: Editor;
  /** Undefined for other documents and for a tutorial not saved yet. */
  documentId: string | undefined;
  open: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("exercises.editor");
  const { data } = useExercises(documentId ?? "", !!documentId);
  const { data: isAssessment } = useQuery({
    queryKey: documentKeys.detail(documentId ?? ""),
    queryFn: () => getMyDocumentById(documentId ?? ""),
    enabled: !!documentId,
    select: (doc) => doc.isAssessment,
  });
  const placed = useEditorState({
    editor,
    selector: ({ editor }) => placedExercises(editor.state.doc),
  });
  // Whether the author solved it says nothing to them here.
  const exercises = documentId
    ? data &&
      inTextOrder(
        playable(data).filter((e) => !isAssessment || e.type === "quiz"),
        placed,
      ).map((e) => ({ ...e, solved: false }))
    : [];
  const automatic =
    !!exercises?.length &&
    !placed.some(
      (id) =>
        id === null || (!isAssessment && exercises.some((e) => e.id === id)),
    );
  return (
    <PracticeContext
      value={{
        exercises,
        assessment: isAssessment ? { percent: null } : undefined,
        current: open ? "" : null,
        toggle: onOpen,
      }}
    >
      {children}
      {automatic && (
        <div className="mt-8 border border-dashed border-current/50 px-3 pb-3">
          <PracticeBlock exerciseId={null} />
          <p className="font-mono text-xs">
            {t(isAssessment ? "automaticGraded" : "automaticBlock")}
          </p>
        </div>
      )}
    </PracticeContext>
  );
}
