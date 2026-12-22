import type { Editor } from "@tiptap/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";
import { type UseFormReturn, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useAutosave } from "@/components/escrever/use-autosave";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { useSaveDocument } from "@/features/documents/queries";
import { refreshIfPublished } from "@/features/documents/refresh-if-published";
import { projectSheet } from "@/features/project/project-read";
import {
  type createDocumentDesignStore,
  selectDesignState,
} from "@/store/create-document-design-store";
import type { DocumentType, UpdateDocumentRequest } from "@/types/api.types";
import { toSaveSnapshot } from "./design-config";

type SaveData = {
  title?: string;
  subtitle?: string;
  content?: object | null;
  projectSheet?: object | null;
};

/**
 * Manual save, debounced autosave and "open the publish page". Edits start with
 * the id set (PATCH on every save); creation starts with undefined and the
 * first save POSTs, then stores the returned id so later saves PATCH it.
 */
export function useDocumentSave({
  initialId,
  docType,
  isContract,
  organizationId,
  designStore,
  form,
  editor,
}: {
  initialId: string | undefined;
  docType: DocumentType;
  isContract: boolean;
  /** Organization chosen on the publish page; every save sends it back unchanged. */
  organizationId: string | null;
  designStore: ReturnType<typeof createDocumentDesignStore>;
  form: UseFormReturn<DocumentFormValues>;
  editor: Editor | null;
}) {
  const t = useTranslations("editor");
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [documentId, setDocumentId] = useState<string | undefined>(initialId);
  const documentIdRef = useRef<string | undefined>(initialId);
  const saveMutation = useSaveDocument(documentId);

  const buildSavePayload = useCallback(
    (
      data: SaveData,
      metadata?: { categoryId?: string; tags?: string[] },
    ): UpdateDocumentRequest => {
      const design = selectDesignState(designStore.getState());
      const asRecord = (v: unknown): Record<string, unknown> | null =>
        v == null ? null : (v as Record<string, unknown>);
      return {
        title: data.title || "",
        type: docType,
        abstract: data.subtitle || null,
        content: (data.content as Record<string, unknown> | null) ?? null,
        coverImageUrl: design.coverImage || null,
        // Only what the API takes: empty fields and unfinished links stay in the editor.
        ...(docType === "project"
          ? { projectSheet: projectSheet(data.projectSheet) }
          : {}),
        ...(metadata?.categoryId ? { categoryId: metadata.categoryId } : {}),
        ...(metadata?.tags && metadata.tags.length > 0
          ? { tags: metadata.tags }
          : {}),
        // The organization selection always travels with the save: an id
        // links the document, null makes it personal again.
        organizationId,
        typography: design.typography,
        paperStyle: asRecord(design.paperStyle),
        paperTexture: asRecord(design.paperTexture),
        coverSettings: asRecord(design.coverSettings),
        documentHeader: asRecord(design.documentHeader),
        documentFooter: asRecord(design.documentFooter),
        documentSignature: asRecord(design.documentSignature),
      };
    },
    [designStore, organizationId, docType],
  );

  const persistDocumentId = useCallback(
    (id: string | undefined) => {
      // A new contract gets its own address once saved, so a reload reopens it.
      if (id && isContract && !documentIdRef.current)
        window.history.replaceState(null, "", `/contracts/${id}/edit`);
      documentIdRef.current = id;
      setDocumentId(id);
    },
    [isContract],
  );

  // Debounced save against the last saved snapshot. Only runs once the document
  // exists (documentId set) so it PATCHes instead of creating on every
  // keystroke; the first server save is manual. The localStorage draft
  // (use-document-form) still covers unsaved new documents.
  const watchedValues = useWatch({ control: form.control });
  const autosaveRef = useRef<() => Promise<boolean>>(async () => false);
  const { markSaved } = useAutosave({
    values: toSaveSnapshot(watchedValues),
    enabled: !!documentId,
    onSave: () => autosaveRef.current(),
  });

  const onSave = useCallback(
    async (data: SaveData): Promise<boolean> => {
      if (!data.title?.trim()) return false;
      const snapshot = toSaveSnapshot(form.getValues());
      setIsSaving(true);
      try {
        const payload = buildSavePayload({
          ...data,
          content: editor?.getJSON() ?? data.content,
        });
        const saved = await saveMutation.mutateAsync(payload);
        if (saved?.id) persistDocumentId(saved.id);
        void refreshIfPublished(saved);
        markSaved(snapshot);
        setLastSaved(new Date());
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Erro ao salvar documento:", error);
        toast.error(t("saveError"));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [
      t,
      buildSavePayload,
      editor,
      form,
      markSaved,
      persistDocumentId,
      saveMutation,
    ],
  );
  autosaveRef.current = () => onSave(form.getValues());

  // Publishing has its own page: save first (creating a new document), then go there.
  const openPublish = useCallback(async () => {
    setIsPublishing(true);
    const saved = await onSave(form.getValues());
    setIsPublishing(false);
    if (saved && documentIdRef.current)
      router.push(`/edit/${documentIdRef.current}/publish`);
  }, [onSave, form, router]);

  return {
    documentId,
    isSaving,
    isPublishing,
    lastSaved,
    onSave,
    openPublish,
    buildSavePayload,
  };
}
