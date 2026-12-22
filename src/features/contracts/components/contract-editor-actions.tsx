"use client";

import { FileSignature, Send } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ContractApiError, sendContract } from "../api";
import { useContract, useContractMutation } from "../queries";

const BAR =
  "ml-1 @max-sm:ml-0 h-8 bg-background font-mono text-xs uppercase tracking-wider text-foreground hover:bg-background/90";

/**
 * The contract editor's bar actions, in place of publishing: send (saving
 * first) and the way back to the contracts panel. Resending a signed contract
 * goes through the panel, which warns that it makes a new version.
 */
export function ContractEditorActions({
  documentId,
  save,
}: {
  documentId: string | undefined;
  /** Saves the text; false when it could not. */
  save: () => Promise<boolean>;
}) {
  const t = useTranslations("contracts.panel");
  const tErr = useTranslations("contracts.errors");
  const contract = useContract(documentId);
  const send = useContractMutation(() => sendContract(documentId as string));
  const sent = (contract.data?.version ?? 0) > 0;
  const signed = contract.data?.status === "signed";

  const onSend = async () => {
    if (!(await save())) return;
    send.mutate(undefined, {
      onSuccess: (r) => toast.success(t("sentOk", { version: r.version })),
      onError: (e) =>
        toast.error(
          e instanceof ContractApiError ? tErr(e.code) : tErr("generic"),
        ),
    });
  };

  return (
    <>
      <Link
        href="/contracts"
        title={t("title")}
        className={cn(
          buttonVariants({ size: "sm", variant: "ghost" }),
          // On the narrowest paper only sending fits the bar.
          "ml-1 h-8 px-1.5 @max-sm:ml-0 @max-sm:px-1 @max-xs:hidden",
        )}
      >
        <FileSignature className="size-4" />
        <span className="sr-only">{t("title")}</span>
      </Link>
      {signed ? (
        <Link
          href="/contracts"
          className={cn(buttonVariants({ size: "sm" }), BAR)}
        >
          <Send className="size-4" />
          <span className="ml-2 hidden sm:inline">{t("resend")}</span>
        </Link>
      ) : (
        <Button
          size="sm"
          disabled={!documentId || send.isPending}
          onClick={onSend}
          className={BAR}
        >
          <Send className="size-4" />
          <span className="ml-2 hidden sm:inline">
            {sent ? t("resend") : t("send")}
          </span>
        </Button>
      )}
    </>
  );
}
