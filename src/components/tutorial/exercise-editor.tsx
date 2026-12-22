"use client";

import { ImageUp, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  addOption,
  draftProblem,
  type ExerciseDraft,
  MAX_OPTIONS,
  MIN_OPTIONS,
  removeOption,
  toInput,
} from "@/features/tutorial/draft";
import {
  IMAGE_ACCEPT,
  uploadWithToast,
  useUploadToast,
} from "@/features/uploads/api";
import { CODE_LANGUAGES } from "@/lib/highlighter";
import { cn } from "@/lib/utils";
import { EXERCISE_LEVELS, type ExerciseLevel } from "@/types/api/exercises";
import { ExerciseSheet } from "./exercise-sheet";
import { ExercisePaper, LABEL } from "./exercises-frame";

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className={LABEL}>
        {label}
      </Label>
      {children}
    </div>
  );
}

function ImageField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const t = useTranslations("exercises.editor");
  const messages = useUploadToast("image");
  const file = useRef<HTMLInputElement>(null);
  return (
    <Field id={id} label={label}>
      <div className="flex gap-2">
        <Input
          id={id}
          type="url"
          value={value}
          placeholder={t("imagePlaceholder")}
          onChange={(e) => onChange(e.target.value)}
        />
        <Button
          variant="outline"
          size="icon"
          aria-label={t("upload")}
          title={t("upload")}
          onClick={() => file.current?.click()}
        >
          <ImageUp aria-hidden />
        </Button>
        <input
          ref={file}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          onChange={async (e) => {
            const [picked] = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (!picked) return;
            const uploaded = await uploadWithToast(picked, "editor", messages);
            if (uploaded) onChange(uploaded.url);
          }}
        />
      </div>
    </Field>
  );
}

const SELECT =
  "h-9 cursor-pointer justify-self-start rounded-xs border border-input bg-background px-2 font-mono text-sm";

/** The form of one exercise, with a preview that is the reader's own sheet. */
export function ExerciseEditor({
  draft,
  onChange,
  number,
  total,
  dirty,
  saving,
  failed,
  onSave,
}: {
  draft: ExerciseDraft;
  /** An updater, so an upload that ends late does not undo what was typed meanwhile. */
  onChange: (update: (draft: ExerciseDraft) => ExerciseDraft) => void;
  number: number;
  total: number;
  dirty: boolean;
  saving: boolean;
  failed: boolean;
  onSave: () => void;
}) {
  const t = useTranslations("exercises.editor");
  const te = useTranslations("exercises");
  const tc = useTranslations("code");
  const id = useId();
  const [preview, setPreview] = useState(false);
  const problem = draftProblem(draft);
  const isQuiz = draft.type === "quiz";
  const patch = (fields: Partial<ExerciseDraft>) =>
    onChange((before) => ({ ...before, ...fields }));
  const setAt = (
    field: "options" | "explanations",
    index: number,
    value: string,
  ) =>
    onChange((before) => ({
      ...before,
      [field]: before[field].map((v, i) => (i === index ? value : v)),
    }));

  return (
    <div className="space-y-3">
      <div className="flex">
        {([false, true] as const).map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={preview === value}
            onClick={() => setPreview(value)}
            className={cn(
              LABEL,
              "-ml-px cursor-pointer border border-foreground px-3 py-1.5 first:ml-0",
              preview === value
                ? "bg-foreground text-background"
                : "bg-background hover:bg-secondary",
            )}
          >
            {t(value ? "preview" : "write")}
          </button>
        ))}
      </div>

      {preview ? (
        <ExerciseSheet
          exercise={{ id: "preview", ...toInput(draft) }}
          number={number}
          total={total}
          onClear={async () => {}}
          onSubmit={async (answer) =>
            answer.type === "practice"
              ? { isCorrect: true }
              : {
                  isCorrect: answer.answerIndex === draft.correct,
                  explanation: draft.explanations[answer.answerIndex],
                }
          }
        />
      ) : (
        <ExercisePaper className="grid gap-6">
          <Field id={`${id}-level`} label={te("level")}>
            <select
              id={`${id}-level`}
              value={draft.level}
              onChange={(e) =>
                patch({ level: e.target.value as ExerciseLevel })
              }
              className={SELECT}
            >
              {EXERCISE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {te(`levels.${level}`)}
                </option>
              ))}
            </select>
          </Field>
          <Field id={`${id}-text`} label={t(isQuiz ? "question" : "prompt")}>
            <Textarea
              id={`${id}-text`}
              value={draft.text}
              placeholder={t(
                isQuiz ? "questionPlaceholder" : "promptPlaceholder",
              )}
              onChange={(e) => patch({ text: e.target.value })}
            />
          </Field>

          {isQuiz && (
            <Field id={`${id}-topic`} label={t("topic")}>
              <Input
                id={`${id}-topic`}
                value={draft.topic}
                maxLength={60}
                placeholder={t("topicPlaceholder")}
                aria-describedby={`${id}-topic-hint`}
                onChange={(e) => patch({ topic: e.target.value })}
              />
              <p
                id={`${id}-topic-hint`}
                className="text-sm text-muted-foreground"
              >
                {t("topicHint")}
              </p>
            </Field>
          )}
          {isQuiz && (
            <fieldset className="grid gap-2">
              <legend className={cn(LABEL, "mb-1")}>{t("options")}</legend>
              <p className="text-sm text-muted-foreground">
                {t("optionsHint")}
              </p>
              {draft.options.map((option, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: controlled fields, the position is the option's identity
                <div key={i} className="mt-2 grid gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`${id}-correct`}
                      aria-label={t("correct", { n: i + 1 })}
                      checked={draft.correct === i}
                      onChange={() => patch({ correct: i })}
                      className="size-5 shrink-0 cursor-pointer accent-emerald-600"
                    />
                    <Input
                      aria-label={t("option", { n: i + 1 })}
                      value={option}
                      onChange={(e) => setAt("options", i, e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("removeOption", { n: i + 1 })}
                      disabled={draft.options.length <= MIN_OPTIONS}
                      onClick={() =>
                        onChange((before) => removeOption(before, i))
                      }
                    >
                      <X aria-hidden />
                    </Button>
                  </div>
                  <Textarea
                    aria-label={t("explanation", { n: i + 1 })}
                    value={draft.explanations[i]}
                    maxLength={1000}
                    placeholder={t(
                      draft.correct === i ? "whyRight" : "whyWrong",
                    )}
                    onChange={(e) => setAt("explanations", i, e.target.value)}
                    className="ml-7 min-h-16 w-auto text-sm"
                  />
                </div>
              ))}
              {draft.options.length < MAX_OPTIONS && (
                <Button
                  variant="outline"
                  size="sm"
                  className="justify-self-start"
                  onClick={() => onChange(addOption)}
                >
                  <Plus aria-hidden />
                  {t("addOption")}
                </Button>
              )}
            </fieldset>
          )}

          <Field id={`${id}-code`} label={t("code")}>
            <select
              aria-label={tc("language")}
              value={draft.code.language ?? ""}
              onChange={(e) =>
                patch({
                  code: { ...draft.code, language: e.target.value || null },
                })
              }
              className={SELECT}
            >
              <option value="">{tc("plain")}</option>
              {CODE_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
            <Textarea
              id={`${id}-code`}
              value={draft.code.text}
              placeholder={t("codePlaceholder")}
              spellCheck={false}
              className="font-mono text-sm"
              onChange={(e) =>
                patch({ code: { ...draft.code, text: e.target.value } })
              }
            />
          </Field>

          {!isQuiz && (
            <>
              <Field id={`${id}-result`} label={t("result")}>
                <Textarea
                  id={`${id}-result`}
                  value={draft.result}
                  placeholder={t("resultPlaceholder")}
                  onChange={(e) => patch({ result: e.target.value })}
                />
              </Field>
              <ImageField
                id={`${id}-image`}
                label={t("resultImage")}
                value={draft.imageUrl}
                onChange={(imageUrl) => patch({ imageUrl })}
              />
            </>
          )}
        </ExercisePaper>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onSave} disabled={!dirty || !!problem || saving}>
          {saving ? t("saving") : t("save")}
        </Button>
        <p
          role={failed ? "alert" : undefined}
          className={cn(
            "text-sm",
            failed ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {failed
            ? t("saveError")
            : dirty && problem && t(`problems.${problem}`)}
        </p>
      </div>
    </div>
  );
}
