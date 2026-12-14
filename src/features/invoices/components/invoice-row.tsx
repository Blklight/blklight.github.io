"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import * as api from "@/features/invoices/api";
import { ConfirmDialog } from "@/features/invoices/components/confirm-dialog";
import {
  StatusBadge,
  useDocumentCode,
} from "@/features/invoices/components/status-badge";
import { SectionTitle } from "@/features/invoices/components/ui";
import { formatCurrency, formatDate } from "@/features/invoices/format";
import { useCanManage } from "@/features/invoices/owner";
import { useInvoiceMutation } from "@/features/invoices/queries";
import {
  canConvert,
  canSetStatus,
  daysUntil,
  isOverdue,
  isPending,
  totalCents,
} from "@/features/invoices/rules";
import type { Invoice } from "@/features/invoices/types";
import { cn } from "@/lib/utils";

export function useDueLabel() {
  const t = useTranslations("invoices.dashboard");
  return (i: Invoice) => {
    if (i.kind !== "invoice" || !i.dueDate || !isPending(i)) return null;
    const d = daysUntil(i.dueDate);
    if (d < 0) return t("overdueBy", { days: -d });
    if (d === 0) return t("dueToday");
    return t("dueIn", { days: d });
  };
}

/** Shared by the column header and every row so they line up. */
export const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_2rem] gap-x-4 sm:grid-cols-[5rem_minmax(0,1fr)_11rem_8rem_6.5rem_2rem]";

export function InvoiceRow({
  invoice,
  clientName,
  announce,
}: {
  invoice: Invoice;
  clientName: string;
  announce: (text: string, tone?: "ok" | "error") => void;
}) {
  const t = useTranslations("invoices.dashboard");
  const tEditor = useTranslations("invoices.editor");
  const tDoc = useTranslations("invoices.doc");
  const tErr = useTranslations("invoices.errors");
  const locale = useLocale();
  const router = useRouter();
  const documentCode = useDocumentCode();
  const dueLabel = useDueLabel()(invoice);
  const duplicate = useInvoiceMutation(() => api.duplicateInvoice(invoice.id));
  const convert = useInvoiceMutation(() => api.convertQuote(invoice.id));
  const markPaid = useInvoiceMutation(() =>
    api.setInvoiceStatus(invoice.id, "paid"),
  );
  const canManage = useCanManage(invoice.owner);
  const [confirm, setConfirm] = useState<"paid" | "delete" | null>(null);
  const remove = useInvoiceMutation(() => api.deleteInvoice(invoice.id));
  const href = `/invoices/${invoice.id}`;
  const dueText =
    dueLabel ??
    (invoice.kind === "quote" &&
    invoice.validUntil &&
    (invoice.status === "draft" || invoice.status === "sent")
      ? t("validUntil", { date: formatDate(invoice.validUntil, locale) })
      : "—");
  const onError = (e: unknown) =>
    announce(
      e instanceof api.InvoiceApiError ? tErr(e.code) : tErr("generic"),
      "error",
    );

  return (
    <li className={cn(ROW_GRID, "group relative items-center py-3.5")}>
      <span className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:block">
        {documentCode(invoice.kind, invoice.number)}
      </span>
      <span className="min-w-0">
        {/* Stretched link: the whole row opens the document; the menu stays above it. */}
        <Link
          href={href}
          className="block truncate font-medium outline-none after:absolute after:inset-0 group-hover:underline underline-offset-4 focus-visible:after:outline-2 focus-visible:after:outline-foreground"
        >
          {invoice.projectName || tDoc("untitled")}
        </Link>
        <span className="block truncate text-xs text-muted-foreground">
          <span className="sm:hidden">
            {documentCode(invoice.kind, invoice.number)} ·{" "}
          </span>
          {clientName || t("noClient")}
        </span>
        {/* Phones drop the amount and due columns: fold them in here. */}
        <span className="mt-0.5 block truncate font-mono text-xs sm:hidden">
          <span className="font-semibold">
            {formatCurrency(totalCents(invoice), invoice.currency, locale)}
          </span>
          {dueText !== "—" && (
            <span
              className={
                isOverdue(invoice)
                  ? "text-crimson-600 dark:text-crimson-400"
                  : "text-muted-foreground"
              }
            >
              {" · "}
              {dueText}
            </span>
          )}
        </span>
      </span>
      <span
        className={cn(
          "hidden truncate text-xs sm:block",
          isOverdue(invoice)
            ? "text-crimson-600 dark:text-crimson-400"
            : "text-muted-foreground",
        )}
      >
        {dueText}
      </span>
      <span className="hidden text-right font-mono font-semibold tabular-nums sm:block">
        {formatCurrency(totalCents(invoice), invoice.currency, locale)}
      </span>
      <span className="text-right">
        <StatusBadge invoice={invoice} />
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("actions")}
          className="relative z-10 flex size-8 items-center justify-center rounded-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => router.push(href)}>
            {t("open")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              duplicate.mutate(undefined, {
                onSuccess: (c) => router.push(`/invoices/${c.id}`),
                onError,
              })
            }
          >
            {tEditor("duplicate")}
          </DropdownMenuItem>
          {invoice.publicToken && (
            <DropdownMenuItem
              onClick={() =>
                navigator.clipboard
                  .writeText(
                    `${window.location.origin}/f/${invoice.publicToken}`,
                  )
                  .then(
                    () => announce(tEditor("copiedLink")),
                    () => announce(tErr("clipboard"), "error"),
                  )
              }
            >
              {tEditor("copyLink")}
            </DropdownMenuItem>
          )}
          {canConvert(invoice) && canManage && (
            <DropdownMenuItem
              onClick={() =>
                convert.mutate(undefined, {
                  onSuccess: (c) => router.push(`/invoices/${c.id}`),
                  onError,
                })
              }
            >
              {tEditor("convert")}
            </DropdownMenuItem>
          )}
          {canSetStatus(invoice, "paid") && canManage && (
            <DropdownMenuItem onClick={() => setConfirm("paid")}>
              {tEditor("markPaid")}
            </DropdownMenuItem>
          )}
          {/* Drafts can be thrown away from the list, without opening them. */}
          {invoice.status === "draft" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setConfirm("delete")}
              >
                {tEditor("delete")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        kind={confirm}
        pending={markPaid.isPending || remove.isPending}
        onClose={() => setConfirm(null)}
        onConfirm={(kind) =>
          (kind === "delete" ? remove : markPaid).mutate(undefined, {
            onSuccess: () => setConfirm(null),
            onError,
          })
        }
      />
    </li>
  );
}

export function SideList({
  title,
  items,
}: {
  title: string;
  items: Invoice[];
}) {
  const t = useTranslations("invoices.doc");
  const locale = useLocale();
  const dueLabel = useDueLabel();
  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      {
        <ul className="flex flex-col gap-1">
          {items.map((i) => (
            <li key={i.id}>
              <Link
                href={`/invoices/${i.id}`}
                className="group flex items-center gap-3 rounded-xs py-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0",
                    isOverdue(i) ? "bg-crimson-600" : "bg-foreground/40",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm group-hover:underline underline-offset-4">
                    {i.projectName || t("untitled")}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {dueLabel(i) ?? i.clientSnapshot?.name}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs">
                  {formatCurrency(totalCents(i), i.currency, locale)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      }
    </section>
  );
}
