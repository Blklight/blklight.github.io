"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useMemo, useState } from "react";
import type { StoreApi, UseBoundStore } from "zustand";
import { useDocumentDesign } from "@/components/document/use-document-design";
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
import {
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  applyTemplateToDocument,
  designFieldsFingerprint,
  isDesignCustomized,
} from "@/lib/apply-design-template";
import {
  type DocumentDesignStore,
  defaultDocumentDesign,
} from "@/store/create-document-design-store";
import type { DesignTemplate } from "@/store/useDesignTemplatesStore";
import { useDesignTemplatesStore } from "@/store/useDesignTemplatesStore";
import { TemplatePickerItem } from "./template-picker-item";

interface TemplatePickerProps {
  designStore: UseBoundStore<StoreApi<DocumentDesignStore>>;
  onClose: () => void;
  /** Contracts: apply font and letterhead only, never the paper's color or texture. */
  plainPaper?: boolean;
}

export function TemplatePicker({
  designStore,
  onClose,
  plainPaper = false,
}: TemplatePickerProps) {
  const t = useTranslations("templates");
  const tc = useTranslations("common");
  const templates = useDesignTemplatesStore((s) => s.templates);
  const design = useDocumentDesign(designStore);
  const [pendingTemplate, setPendingTemplate] = useState<DesignTemplate | null>(
    null,
  );

  // Activity (cacheComponents) hides the page instead of unmounting it: close on hide.
  useLayoutEffect(() => {
    return () => setPendingTemplate(null);
  }, []);

  const sorted = useMemo(
    () => [...templates].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [templates],
  );

  const currentFingerprint = designFieldsFingerprint(design);

  const isApplied = (template: DesignTemplate) =>
    currentFingerprint ===
    designFieldsFingerprint(
      plainPaper
        ? {
            ...template.snapshot,
            paperStyle: defaultDocumentDesign.paperStyle,
            paperTexture: defaultDocumentDesign.paperTexture,
          }
        : template.snapshot,
    );

  const apply = (template: DesignTemplate) => {
    applyTemplateToDocument(designStore, template, { plainPaper });
    setPendingTemplate(null);
    onClose();
  };

  const handleSelect = (template: DesignTemplate) => {
    if (isApplied(template)) return;
    if (isDesignCustomized(designStore)) {
      setPendingTemplate(template);
      return;
    }
    apply(template);
  };

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>{t("pickTheme")}</SheetTitle>
        <SheetDescription>{t("pickThemeHint")}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-4">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <p className="text-sm font-mono uppercase tracking-wider text-foreground/40">
              {t("none")}
            </p>
            <Link
              href="/design"
              onClick={onClose}
              className="text-xs font-mono uppercase tracking-wider text-foreground/60 hover:text-foreground transition-colors underline underline-offset-2"
            >
              {t("createFirst")}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map((template) => (
              <TemplatePickerItem
                key={template.id}
                template={template}
                isApplied={isApplied(template)}
                onApply={() => handleSelect(template)}
              />
            ))}
          </div>
        )}
      </div>

      <SheetFooter>
        <Link
          href="/design"
          onClick={onClose}
          className="text-[10px] font-mono uppercase tracking-wider text-foreground/40 hover:text-foreground transition-colors"
        >
          {t("manage")}
        </Link>
      </SheetFooter>

      <AlertDialog
        open={pendingTemplate !== null}
        onOpenChange={(open) => {
          if (!open) setPendingTemplate(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("applyTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("applyConfirm", { name: pendingTemplate?.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingTemplate(null)}>
              {tc("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingTemplate) apply(pendingTemplate);
              }}
            >
              {t("apply")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
