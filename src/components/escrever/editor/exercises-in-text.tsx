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
  blockTab,
  ExercisesFiled,
  PracticeBlock,
  PracticeContext,
  PracticeEnd,
} from "@/components/tutorial/practice-entry";
import { Button } from "@/components/ui/button";
import { getMyDocumentById } from "@/features/documents/api";
import { documentKeys } from "@/features/documents/queries";
import {
  exerciseBlock,
  exercisesOf,
  inTextOrder,
  needsRest,
} from "@/features/tutorial/blocks";
import { playable } from "@/features/tutorial/draft";
import {
  ExercisesNode,
  placedBlocks,
} from "@/features/tutorial/exercises-node";
import { useExercises } from "@/features/tutorial/queries";
import { cn } from "@/lib/utils";

/** The reader's own block, with a way to take it out of the text. */
function ExercisesView({ node, deleteNode, selected }: NodeViewProps) {
  const t = useTranslations("exercises.editor");
  const practice = use(PracticeContext);
  const block = exerciseBlock(node.attrs);
  const { exercises, assessment, blocks = [] } = practice ?? {};
  const inside = exercises && exercisesOf(block, exercises, blocks);
  const shown = !!inside?.length || (!!assessment && !!exercises?.length);
  const first = exercises && inside ? exercises.indexOf(inside[0]) + 1 : 0;
  return (
    <NodeViewWrapper
      contentEditable={false}
      data-exercises=""
      data-drag-handle
      className={cn(
        "relative cursor-grab rounded-xs outline-offset-8",
        selected && "outline-2 outline-foreground",
      )}
    >
      {assessment && block.ids && inside?.length ? (
        <ExercisesFiled tab={blockTab(block)}>
          <div className="text-lg font-bold leading-snug">
            {t("questions", {
              count: inside.length,
              from: first,
              to: first + inside.length - 1,
            })}
          </div>
          <div className="mt-3 text-xs">{t("questionHidden")}</div>
        </ExercisesFiled>
      ) : shown && !(assessment && block.ids) ? (
        <PracticeBlock block={block} />
      ) : (
        <ExercisesFiled tab={blockTab(block)}>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            {t(
              !exercises
                ? "loading"
                : !block.ids
                  ? "restEmpty"
                  : assessment && block.ids.length > 0
                    ? "blockHidden"
                    : "blockEmpty",
            )}
            {practice && exercises && block.ids && (
              <Button
                size="sm"
                onClick={(event) => practice.toggle(block, event)}
                className="bg-dark text-light hover:bg-dark/85"
              >
                {t("fill")}
              </Button>
            )}
          </div>
        </ExercisesFiled>
      )}
      <button
        type="button"
        aria-label={t("unplace")}
        title={t("unplaceHint")}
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
 * Gives the blocks in the text their exercises. Shows also the one readers get at the end, when
 * some exercise is in none.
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
  const blocks = useEditorState({
    editor,
    selector: ({ editor }) => placedBlocks(editor.state.doc),
  });
  // Whether the author solved it says nothing to them here.
  const exercises = documentId
    ? data &&
      inTextOrder(
        playable(data).filter((e) => !isAssessment || e.type === "quiz"),
        blocks,
      ).map((e) => ({ ...e, solved: false }))
    : [];
  return (
    <PracticeContext
      value={{
        exercises,
        blocks,
        assessment: isAssessment ? { percent: null } : undefined,
        current: open ? "" : null,
        toggle: onOpen,
      }}
    >
      {children}
      {exercises && needsRest(exercises, blocks, isAssessment) && (
        <div className="mt-8 border border-dashed border-current/50 px-3 pb-3">
          <PracticeEnd />
          <p className="font-mono text-xs">
            {t(isAssessment ? "automaticGraded" : "automaticBlock")}
          </p>
        </div>
      )}
    </PracticeContext>
  );
}
