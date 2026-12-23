"use client";

import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useEffectEvent, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  type ExerciseBlock,
  exercisesOf,
  REST_BLOCK,
} from "@/features/tutorial/blocks";
import {
  type ExerciseDraft,
  emptyDraft,
  toDraft,
  toInput,
} from "@/features/tutorial/draft";
import type { AuthorExercise, ExerciseInput } from "@/types/api/exercises";
import { ExerciseEditor } from "./exercise-editor";
import { type BlockActions, ExerciseList } from "./exercise-list";
import { ExercisesFrame } from "./exercises-frame";

/** What the open form edits: a saved exercise, or a new one while `id` is null. */
interface OpenForm {
  id: string | null;
  /** The block a new one goes in. */
  block: string;
  saved: ExerciseDraft;
  draft: ExerciseDraft;
}

const same = (a: ExerciseDraft, b: ExerciseDraft) =>
  JSON.stringify(a) === JSON.stringify(b);

/** The exercises as their author works on them, beside the text in the editor. */
export function ExercisesAuthorPanel({
  exercises,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
  blocks,
  graded,
  onDirty,
  onClose,
  children,
  ...actions
}: {
  exercises: AuthorExercise[];
  /** Creates it in the block with this key. */
  onCreate: (input: ExerciseInput, key: string) => Promise<unknown>;
  onUpdate: (id: string, input: ExerciseInput) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onReorder: (ids: string[]) => Promise<unknown>;
  /** The blocks in the text, in its order. */
  blocks: ExerciseBlock[];
  /** Worth a grade: readers get only the quizzes. */
  graded?: boolean;
  /** Whether a form has changes that were not saved. */
  onDirty: (dirty: boolean) => void;
  onClose: () => void;
  /** Above the list. */
  children?: ReactNode;
} & BlockActions) {
  const t = useTranslations("exercises");
  const te = useTranslations("exercises.editor");
  const [form, setForm] = useState<OpenForm | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  /** Where the author was going when unsaved changes stopped them. */
  const [leaving, setLeaving] = useState<"list" | "close" | null>(null);
  // Outlives both, so the dialog keeps its words while it fades out.
  const [ask, setAsk] = useState<"discard" | "confirmDelete">("discard");
  const dirty = !!form && !same(form.draft, form.saved);

  const openForm = (
    id: string | null,
    draft: ExerciseDraft,
    block = REST_BLOCK.key,
  ) => {
    setState("idle");
    setForm({ id, block, saved: draft, draft });
  };
  const closeForm = () => {
    setForm(null);
    // Not left to the effect: hidden, this panel runs none.
    onDirty(false);
  };
  const go = (to: "list" | "close") => {
    setLeaving(null);
    // Also on closing: the editor hides this panel instead of unmounting it.
    closeForm();
    if (to === "close") onClose();
  };
  const askToLeave = (to: "list" | "close") => {
    setAsk("discard");
    setLeaving(to);
  };
  const leave = (to: "list" | "close") => (dirty ? askToLeave(to) : go(to));

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    // An open dialog or menu takes its own Escape first.
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (!leaving && !deleting) leave("close");
  });
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  const save = async () => {
    if (!form) return;
    const input = toInput(form.draft);
    setState("saving");
    try {
      await (form.id ? onUpdate(form.id, input) : onCreate(input, form.block));
      setState("idle");
      closeForm();
    } catch {
      setState("failed");
    }
  };

  const run = async (action: () => Promise<unknown>, error: string) => {
    setBusy(true);
    try {
      await action();
    } catch {
      toast.error(error);
    } finally {
      setBusy(false);
    }
  };
  // The sheet shows the same number the reader sees: its place in its block.
  const inBlock = exercisesOf(
    blocks.find((b) =>
      form?.id ? b.ids?.includes(form.id) : b.key === form?.block,
    ) ?? REST_BLOCK,
    exercises,
    blocks,
  );
  const position = inBlock.findIndex((e) => e.id === form?.id);

  return (
    <ExercisesFrame
      meta={t("count", { count: exercises.length })}
      onClose={() => leave("close")}
    >
      {form ? (
        <>
          <div className="mb-3 flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={state === "saving"}
              onClick={() => leave("list")}
            >
              <ChevronLeft aria-hidden />
              {te("back")}
            </Button>
            {!form.id && (
              <h2 className="text-sm font-semibold">
                {te(form.draft.type === "quiz" ? "newQuiz" : "newPractice")}
              </h2>
            )}
          </div>
          {/* Saving locks the form: what is typed meanwhile would be lost when it closes. */}
          <div inert={state === "saving"}>
            <ExerciseEditor
              draft={form.draft}
              onChange={(update) =>
                setForm((f) => f && { ...f, draft: update(f.draft) })
              }
              number={position < 0 ? inBlock.length + 1 : position + 1}
              total={position < 0 ? inBlock.length + 1 : inBlock.length}
              dirty={dirty}
              saving={state === "saving"}
              failed={state === "failed"}
              onSave={() => void save()}
            />
          </div>
        </>
      ) : (
        <>
          {children}
          <ExerciseList
            exercises={exercises}
            busy={busy}
            onOpen={(id) => {
              const exercise = exercises.find((e) => e.id === id);
              if (exercise) openForm(id, toDraft(exercise));
            }}
            onAdd={(type, key) => openForm(null, emptyDraft(type), key)}
            onOrderRest={(ids) =>
              void run(
                () =>
                  onReorder([
                    ...exercises
                      .map((e) => e.id)
                      .filter((id) => !ids.includes(id)),
                    ...ids,
                  ]),
                te("orderError"),
              )
            }
            blocks={blocks}
            graded={graded}
            {...actions}
            onDelete={(id) => {
              setAsk("confirmDelete");
              setDeleting(id);
            }}
          />
        </>
      )}

      <AlertDialog
        open={!!(leaving || deleting)}
        onOpenChange={(open) => {
          if (open) return;
          setLeaving(null);
          setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{te(`${ask}.title`)}</AlertDialogTitle>
            <AlertDialogDescription>{te(`${ask}.body`)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{te(`${ask}.cancel`)}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (leaving) return go(leaving);
                const id = deleting;
                setDeleting(null);
                if (id) void run(() => onDelete(id), te("deleteError"));
              }}
            >
              {te(`${ask}.confirm`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ExercisesFrame>
  );
}
