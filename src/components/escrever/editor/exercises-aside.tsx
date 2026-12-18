"use client";

import { useTranslations } from "next-intl";
import { Activity } from "react";
import { ExercisesAuthorPanel } from "@/components/tutorial/exercises-author-panel";
import {
  ExercisePaper,
  ExercisesFrame,
} from "@/components/tutorial/exercises-frame";
import { Button } from "@/components/ui/button";
import { useExerciseActions, useExercises } from "@/features/tutorial/queries";
import type { AuthorExercise, ExerciseSummary } from "@/types/api/exercises";

const isAuthored = (e: ExerciseSummary): e is AuthorExercise =>
  e.type === "practice" || (e.type === "quiz" && "correctIndex" in e.data);

/**
 * The exercises of a tutorial, on the half of the editor beside its text. Hidden instead of unmounted while
 * another panel is open, so a form in progress is kept.
 */
export function ExercisesAside({
  open,
  documentId,
  onClose,
}: {
  open: boolean;
  documentId: string | undefined;
  onClose: () => void;
}) {
  const t = useTranslations("exercises.editor");
  return (
    <Activity mode={open ? "visible" : "hidden"}>
      <div className="fixed inset-0 z-50 bg-background p-3 font-mono lg:inset-auto lg:top-20 lg:right-0 lg:bottom-6 lg:z-20 lg:w-1/2 lg:bg-transparent lg:py-0 lg:pr-6 lg:pl-8">
        {documentId ? (
          <SavedExercises documentId={documentId} onClose={onClose} />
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
  documentId,
  onClose,
}: {
  documentId: string;
  onClose: () => void;
}) {
  const t = useTranslations("exercises.editor");
  const tc = useTranslations("common");
  const { data, isError, refetch } = useExercises(documentId);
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

  return (
    <ExercisesAuthorPanel
      exercises={data.filter(isAuthored)}
      onCreate={(input) => create.mutateAsync(input)}
      onUpdate={(id, input) => update.mutateAsync({ id, input })}
      onDelete={(id) => remove.mutateAsync(id)}
      onReorder={(ids) =>
        // The API wants every exercise of the document, also those of a type without a form here.
        reorder.mutateAsync([
          ...ids,
          ...data.filter((e) => !isAuthored(e)).map((e) => e.id),
        ])
      }
      onClose={onClose}
    />
  );
}
