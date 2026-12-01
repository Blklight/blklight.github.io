"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { displayStatus } from "../rules";
import type { DisplayStatus, Invoice, InvoiceKind } from "../types";

// System inks only (DESIGN.md): solid ink = settled, crimson = overdue,
// ultraviolet = with the client, sky = partly paid. Text on fills passes AA.
const TONE: Record<DisplayStatus, string> = {
  draft: "border-foreground/40 text-muted-foreground",
  sent: "border-blklight-500 text-blklight-700 dark:text-blklight-300",
  approved: "border-foreground text-foreground",
  rejected: "border-foreground/40 text-muted-foreground line-through",
  paid: "border-foreground bg-foreground text-background",
  void: "border-foreground/40 text-muted-foreground line-through",
  overdue: "border-crimson-600 bg-crimson-600 text-white",
  expired: "border-foreground/40 text-muted-foreground",
  partial: "border-bluesky-600 text-bluesky-800 dark:text-bluesky-300",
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
        "inline-flex items-center border px-1.5 py-0.5 font-mono text-xs uppercase tracking-wider rounded-xs whitespace-nowrap",
        TONE[key],
      )}
    >
      {t(key)}
    </span>
  );
}
