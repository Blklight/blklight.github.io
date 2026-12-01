"use client";

import { useTranslations } from "next-intl";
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

export type ConfirmKind = "send" | "paid" | "void" | "delete" | "client";

/** Steps that can't be taken back ask first (send locks the document; paid, void, delete). */
export function ConfirmDialog({
  kind,
  pending,
  onClose,
  onConfirm,
}: {
  kind: ConfirmKind | null;
  pending?: boolean;
  onClose: () => void;
  onConfirm: (kind: ConfirmKind) => void;
}) {
  const t = useTranslations("invoices.confirm");
  return (
    <AlertDialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {kind && (
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t(`${kind}.title`)}</AlertDialogTitle>
            <AlertDialogDescription>{t(`${kind}.body`)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant={
                kind === "paid" || kind === "send" ? "default" : "destructive"
              }
              disabled={pending}
              onClick={() => onConfirm(kind)}
            >
              {t(`${kind}.action`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
