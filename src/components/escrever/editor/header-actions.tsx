"use client";

import { FileJson, Save, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useState } from "react";
import { ACTION } from "@/components/escrever/document-paper-header";
import { JsonPreviewModal } from "@/components/escrever/modals";
import { Button } from "@/components/ui/button";
import { ContractEditorActions } from "@/features/contracts/components/contract-editor-actions";
import { cn } from "@/lib/utils";

/** Save, the dev-only payload preview, and publish (or the contract actions). */
export function HeaderActions({
  isSaving,
  onSave,
  buildPreview,
  isContract,
  documentId,
  saveNow,
  canPublish,
  onPublish,
}: {
  isSaving: boolean;
  onSave: () => void;
  /** The exact payload a save would send. */
  buildPreview: () => object;
  isContract: boolean;
  documentId: string | undefined;
  saveNow: () => Promise<boolean>;
  canPublish: boolean;
  onPublish: () => void;
}) {
  const t = useTranslations("editor");
  const [preview, setPreview] = useState<object | null>(null);

  // Activity (cacheComponents) hides the page instead of unmounting it: close on hide.
  useLayoutEffect(() => () => setPreview(null), []);

  return (
    <>
      <button
        type="button"
        onClick={onSave}
        disabled={isSaving}
        title={t("save")}
        className={cn(ACTION, "px-1.5")}
      >
        {isSaving ? (
          <span className="size-4 animate-spin border-2 border-current border-t-transparent" />
        ) : (
          <Save />
        )}
        <span className="sr-only">Salvar</span>
      </button>
      {process.env.NODE_ENV === "development" && (
        <button
          type="button"
          onClick={() => setPreview(buildPreview())}
          disabled={isSaving}
          title={t("previewJson")}
          className={cn(ACTION, "hidden px-1.5 sm:flex")}
        >
          <FileJson />
          <span className="sr-only">Preview</span>
        </button>
      )}
      {isContract ? (
        <ContractEditorActions documentId={documentId} save={saveNow} />
      ) : (
        <Button
          size="sm"
          onClick={onPublish}
          disabled={!canPublish}
          data-testid="publish-button"
          aria-label={t("publish")}
          className="ml-1 h-8 bg-background font-mono text-xs uppercase tracking-wider text-foreground hover:bg-background/90"
        >
          <Send className="w-4 h-4" />
          {/* By the paper's width, not the window's: the exercises beside it narrow it. */}
          <span className="ml-2 hidden @lg:inline">{t("publish")}</span>
        </Button>
      )}
      <JsonPreviewModal
        isOpen={preview !== null}
        onClose={() => setPreview(null)}
        data={preview}
        action="save"
      />
    </>
  );
}
