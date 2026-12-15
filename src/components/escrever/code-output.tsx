"use client";

import type { Editor } from "@tiptap/react";
import { ImageUp, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { pastedImageFiles } from "@/components/escrever/image-insert";
import { FRAME } from "@/components/reader/code-frame";
import {
  IMAGE_ACCEPT,
  uploadWithToast,
  useUploadToast,
} from "@/features/uploads/api";
import { cn } from "@/lib/utils";

const ACTION =
  "flex size-7 cursor-pointer items-center justify-center rounded-md text-current/75 hover:bg-current/10 hover:text-current focus-visible:outline-2 focus-visible:outline-current [&_svg]:size-4";

export type CodeOutputAttrs = {
  /** Null when the block has no output; empty while it waits to be filled. */
  output: string | null;
  outputImage: string | null;
};

/** What the code gave when it ran somewhere else: pasted text, a picture (a chart, a screenshot), or both. */
export function CodeOutput({
  editor,
  output,
  outputImage,
  error,
  update,
  onLeave,
}: CodeOutputAttrs & {
  editor: Editor;
  error: boolean;
  update: (attrs: Partial<CodeOutputAttrs>) => void;
  /** Esc in the text. */
  onLeave: () => void;
}) {
  const t = useTranslations("code");
  const messages = useUploadToast("image");
  const fileInput = useRef<HTMLInputElement>(null);
  const editable = editor.isEditable;

  const upload = async (file: File | undefined) => {
    const uploaded = file && (await uploadWithToast(file, "editor", messages));
    if (uploaded && !editor.isDestroyed) update({ outputImage: uploaded.url });
  };

  return (
    <div
      contentEditable={false}
      data-code-output=""
      className={cn(
        FRAME.shell,
        "mt-2",
        error && "bg-red-500/[0.08] shadow-[0_0_0_1px_rgb(239_68_68/0.4)]",
      )}
    >
      <div className={FRAME.header}>
        <span className={FRAME.label}>{t("output")}</span>
        {editable && (
          <div className="ms-auto -me-1 flex gap-0.5">
            <input
              ref={fileInput}
              type="file"
              accept={IMAGE_ACCEPT}
              hidden
              onChange={(e) => {
                void upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              aria-label={t("outputAddImage")}
              title={t("outputAddImage")}
              onClick={() => fileInput.current?.click()}
              className={ACTION}
            >
              <ImageUp />
            </button>
            <button
              type="button"
              aria-label={t("outputRemove")}
              title={t("outputRemove")}
              onClick={() => update({ output: null, outputImage: null })}
              className={ACTION}
            >
              <X />
            </button>
          </div>
        )}
      </div>
      <div className={cn(FRAME.panel, "p-0", error && "border-red-500/30")}>
        {outputImage && (
          <div className="relative p-3">
            {/* biome-ignore lint/performance/noImgElement: the author's own upload, of unknown size */}
            <img
              src={outputImage}
              alt={t("outputImage")}
              className="m-0 h-auto max-w-full"
            />
            {editable && (
              <button
                type="button"
                aria-label={t("outputRemoveImage")}
                title={t("outputRemoveImage")}
                onClick={() => update({ outputImage: null })}
                className={cn(
                  ACTION,
                  "absolute top-2 right-2 border border-foreground/30 bg-background text-foreground hover:bg-secondary",
                )}
              >
                <X />
              </button>
            )}
          </div>
        )}
        <textarea
          value={output ?? ""}
          readOnly={!editable}
          rows={1}
          spellCheck={false}
          wrap="off"
          aria-label={t("output")}
          placeholder={t("outputPlaceholder")}
          onChange={(e) => update({ output: e.target.value })}
          onPaste={(e) => {
            const [file] = pastedImageFiles(e.clipboardData);
            if (!file) return;
            e.preventDefault();
            void upload(file);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            e.stopPropagation();
            onLeave();
          }}
          className="block field-sizing-content max-h-96 min-h-11 w-full resize-none overflow-auto bg-transparent px-4 py-3 font-mono text-[1em] leading-relaxed outline-none placeholder:text-current/50"
        />
      </div>
    </div>
  );
}
