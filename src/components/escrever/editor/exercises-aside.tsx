"use client";

import { type Editor, useEditorState } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { Activity, useEffect, useState } from "react";
import { ExercisesAuthorPanel } from "@/components/tutorial/exercises-author-panel";
import {
  ExercisePaper,
  ExercisesFrame,
} from "@/components/tutorial/exercises-frame";
import { GradingSwitch } from "@/components/tutorial/grading-switch";
import { Button } from "@/components/ui/button";
import { useSetAssessment } from "@/features/assessment/queries";
import { useMyDocument } from "@/features/documents/queries";
import { inTextOrder } from "@/features/tutorial/blocks";
import {
  moveExercise,
  orderBlock,
  placeBlock,
  placedBlocks,
  removeBlock,
  renameBlock,
} from "@/features/tutorial/exercises-node";
import { useExerciseActions, useExercises } from "@/features/tutorial/queries";
import type { AuthorExercise, ExerciseSummary } from "@/types/api/exercises";

const isAuthored = (e: ExerciseSummary): e is AuthorExercise =>
  e.type === "practice" || (e.type === "quiz" && "correctIndex" in e.data);

/**
 * The exercises of a tutorial, on the half of the editor beside its text. Hidden instead of unmounted while
 * another panel is open, so a form in progress is kept.
 */
export function ExercisesAside({
  editor,
  open,
  documentId,
  onClose,
}: {
  editor: Editor;
  open: boolean;
  documentId: string | undefined;
  onClose: () => void;
}) {
  const t = useTranslations("exercises.editor");
  const [dirty, setDirty] = useState(false);
  // Here and not in the panel: hidden behind another one, its effects are off but its changes are still unsaved.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <Activity mode={open ? "visible" : "hidden"}>
      <div className="fixed inset-0 z-50 bg-background p-3 font-mono lg:inset-auto lg:top-20 lg:right-0 lg:bottom-6 lg:z-20 lg:w-1/2 lg:bg-transparent lg:py-0 lg:pr-6 lg:pl-8">
        {documentId ? (
          <SavedExercises
            editor={editor}
            documentId={documentId}
            onDirty={setDirty}
            onClose={onClose}
          />
        ) : (
          <ExercisesFrame onClose={onClose}>
            <ExercisePaper>
              <p className="text-sm">{t("saveFirst")}</p>
            </ExercisePaper>
          </ExercisesFrame>
        )}
      </div>
    </Activity>
  );
}

function SavedExercises({
  editor,
  documentId,
  onDirty,
  onClose,
}: {
  editor: Editor;
  documentId: string;
  onDirty: (dirty: boolean) => void;
  onClose: () => void;
}) {
  const t = useTranslations("exercises.editor");
  const tc = useTranslations("common");
  const { data, isError, refetch } = useExercises(documentId);
  const blocks = useEditorState({
    editor,
    selector: ({ editor }) => placedBlocks(editor.state.doc),
  });
  const { data: document } = useMyDocument(documentId);
  const setAssessment = useSetAssessment(documentId);
  const { create, update, remove, reorder } = useExerciseActions(documentId);

  if (!data)
    return (
      <ExercisesFrame onClose={onClose}>
        {isError && (
          <ExercisePaper>
            <p role="alert" className="mb-4 text-sm">
              {t("loadError")}
            </p>
            <Button variant="outline" onClick={() => void refetch()}>
              {tc("retry")}
            </Button>
          </ExercisePaper>
        )}
      </ExercisesFrame>
    );

  const graded = document?.isAssessment ?? false;
  const exercises = inTextOrder(data.filter(isAuthored), blocks);
  const quizzes = exercises.filter((e) => e.type === "quiz").length;

  return (
    <ExercisesAuthorPanel
      exercises={exercises}
      blocks={blocks}
      graded={graded}
      onUnplace={(key) => removeBlock(editor, key)}
      onRename={(key, title) => renameBlock(editor, key, title)}
      onOrder={(key, ids) => orderBlock(editor, key, ids)}
      onMoveTo={(id, key) => moveExercise(editor, id, key)}
      onPlace={(key, exerciseId) => {
        placeBlock(editor, key, exerciseId);
        // Narrow, the panel covers the text: get out of the way to show where the block went.
        if (!window.matchMedia("(min-width: 64rem)").matches) onClose();
      }}
      onDirty={onDirty}
      onCreate={async (input, key) => {
        const { id } = await create.mutateAsync(input);
        moveExercise(editor, id, key);
      }}
      onUpdate={(id, input) => update.mutateAsync({ id, input })}
      onDelete={async (id) => {
        await remove.mutateAsync(id);
        moveExercise(editor, id, null);
      }}
      onReorder={(ids) =>
        // The API wants every exercise of the document, also those of a type without a form here.
        reorder.mutateAsync([
          ...ids,
          ...data.filter((e) => !isAuthored(e)).map((e) => e.id),
        ])
      }
      onClose={onClose}
    >
      {document && (
        <GradingSwitch
          enabled={graded}
          quizzes={quizzes}
          practices={exercises.length - quizzes}
          onChange={(enabled) => setAssessment.mutateAsync(enabled)}
        />
      )}
    </ExercisesAuthorPanel>
  );
}
