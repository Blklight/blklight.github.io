"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { displayStatus } from "../rules";
import type { DisplayStatus, Invoice, InvoiceKind } from "../types";

const TONE: Record<DisplayStatus, string> = {
  draft: "border-foreground/40 text-muted-foreground",
  sent: "border-blklight-500 text-blklight-600 dark:text-blklight-400",
  approved: "border-emerald-600 text-emerald-700 dark:text-emerald-400",
  rejected: "border-foreground/40 text-muted-foreground line-through",
  paid: "border-emerald-600 bg-emerald-600 text-light",
  void: "border-foreground/40 text-muted-foreground line-through",
  overdue: "border-red-600 bg-red-600 text-light",
  expired: "border-foreground/40 text-muted-foreground",
  partial: "border-amber-600 text-amber-700 dark:text-amber-400",
};

/** "ORC-007" / "FAT-012": prefix per language, number zero-padded to 3. */
export function useDocumentCode() {
  const t = useTranslations("invoices.code");
  return (kind: InvoiceKind, n: number) =>
    `${t(kind)}-${String(n).padStart(3, "0")}`;
}

export function StatusBadge({ invoice }: { invoice: Invoice }) {
  const t = useTranslations("invoices.status");
  const key = displayStatus(invoice);
  return (
    <span
      className={cn(
        "inline-flex items-center border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider rounded-xs whitespace-nowrap",
        TONE[key],
      )}
    >
      {t(key)}
    </span>
  );
}
