"use client";

import { useLayoutEffect, useRef } from "react";
import { type Control, Controller, type FieldErrors } from "react-hook-form";
import type { PaperColors } from "@/components/document/types";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { cn } from "@/lib/utils";

/** Title and subtitle on the paper, in the paper's colors and font. */
export function TitleFields({
  control,
  errors,
  readOnly,
  fontClass,
  paperColors,
  titlePlaceholder,
  abstractPlaceholder,
}: {
  control: Control<DocumentFormValues>;
  errors: FieldErrors<DocumentFormValues>;
  readOnly: boolean;
  fontClass: string;
  paperColors: PaperColors | null;
  titlePlaceholder: string;
  abstractPlaceholder: string;
}) {
  const errorMessage = useValidationMessage();
  const placeholderColor =
    paperColors?.muted || "hsl(var(--muted-foreground) / 0.5)";

  return (
    <>
      <Controller
        name="title"
        control={control}
        render={({ field }) => (
          <GrowingTextarea
            {...field}
            readOnly={readOnly}
            placeholder={titlePlaceholder}
            data-testid="editor-title-input"
            data-doc-title
            className={`w-full text-3xl md:text-4xl font-bold tracking-tight bg-transparent border-none outline-none mb-3 transition-colors duration-300 ${fontClass}`}
            style={{ color: paperColors?.text || undefined }}
          />
        )}
      />
      <style>{`
            textarea[placeholder="${titlePlaceholder}"]::placeholder {
              color: ${placeholderColor};
            }
          `}</style>
      {errors.title && (
        <p className="text-red-500 text-sm mb-2">
          {errorMessage(errors.title.message)}
        </p>
      )}

      <Controller
        name="subtitle"
        control={control}
        render={({ field }) => (
          <GrowingTextarea
            {...field}
            value={field.value || ""}
            readOnly={readOnly}
            placeholder={abstractPlaceholder}
            data-testid="editor-subtitle-input"
            className={`w-full text-xl bg-transparent border-none outline-none mb-8 transition-colors duration-300 ${fontClass}`}
            style={{ color: paperColors?.muted || undefined }}
          />
        )}
      />
      <style>{`
            textarea[placeholder="${abstractPlaceholder}"]::placeholder {
              color: ${placeholderColor};
            }
          `}</style>
    </>
  );
}

/** Title and subtitle wrap like the reader's heading: one line, grown to fit, Enter does not break it. */
function GrowingTextarea({
  onKeyDown,
  ...props
}: React.ComponentProps<"textarea">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the text changes
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return (
    <textarea
      {...props}
      ref={ref}
      rows={1}
      className={cn("block resize-none overflow-hidden", props.className)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
        onKeyDown?.(e);
      }}
    />
  );
}
