"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { endSessionLocal } from "@/lib/session";
import { useAuthStore } from "@/store/useAuthStore";
import { deleteAccount } from "../api";

/** Deleting needs the username typed back: the API soft-deletes and ends every session. */
export function DeleteAccount() {
  const t = useTranslations("account");
  const router = useRouter();
  const username = useAuthStore((s) => s.user?.username ?? "");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await deleteAccount();
      endSessionLocal();
      toast.success(t("deleted"));
      router.replace("/");
    } catch {
      toast.error(t("deleteError"));
      setBusy(false);
    }
  };

  return (
    <AlertDialog onOpenChange={(open) => !open && setTyped("")}>
      <AlertDialogTrigger
        render={
          <Button className="rounded-xs bg-white text-crimson-600 hover:bg-white/90">
            {t("deleteAccount")}
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("deleteText")}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="delete-confirm">
            {t("deleteConfirmLabel", { username })}
          </Label>
          <Input
            id="delete-confirm"
            autoComplete="off"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xs">
            {t("cancel")}
          </AlertDialogCancel>
          <Button
            variant="destructive"
            className="rounded-xs"
            disabled={busy || typed.trim() !== username}
            onClick={() => void confirm()}
          >
            {busy ? t("deleting") : t("deleteForever")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
