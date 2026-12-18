"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActionStatus,
  CTA,
  EYEBROW,
  useActionStatus,
} from "@/components/page-actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useValidationMessage } from "@/i18n/use-validation-message";
import * as api from "../api";
import { formatCurrency, formatDate } from "../format";
import { useInvoiceMutation } from "../queries";
import {
  canManageLink,
  canRecordPayment,
  openCents,
  paidCents,
  today,
  totalCents,
} from "../rules";
import { paymentSchema } from "../schema";
import { type Invoice, PAYMENT_METHODS, type PaymentInput } from "../types";
import { Panel } from "./ui";

/** After send: money received, the client link and what happened, newest first. */
export function InvoiceActivity({
  invoice,
  canManage,
  onError,
}: {
  invoice: Invoice;
  canManage: boolean;
  onError: (e: unknown) => void;
}) {
  return (
    <div className="flex flex-col gap-6 print:hidden">
      {invoice.kind === "invoice" && (
        <Payments invoice={invoice} canManage={canManage} onError={onError} />
      )}
      <PublicLink invoice={invoice} canManage={canManage} onError={onError} />
      <Timeline invoice={invoice} />
    </div>
  );
}

function Payments({
  invoice,
  canManage,
  onError,
}: {
  invoice: Invoice;
  canManage: boolean;
  onError: (e: unknown) => void;
}) {
  const t = useTranslations("invoices.activity");
  const tm = useTranslations("invoices.paymentMethod");
  const locale = useLocale();
  const money = (c: number) => formatCurrency(c, invoice.currency, locale);
  const open = openCents(invoice);
  const remove = useInvoiceMutation((paymentId: string) =>
    api.deletePayment(invoice.id, paymentId),
  );
  const editable = canManage && canRecordPayment(invoice);

  return (
    <Panel title={t("payments")}>
      <dl className="grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className={EYEBROW}>{t("total")}</dt>
          <dd className="font-mono">{money(totalCents(invoice))}</dd>
        </div>
        <div>
          <dt className={EYEBROW}>{t("paid")}</dt>
          <dd className="font-mono">{money(paidCents(invoice))}</dd>
        </div>
        <div>
          <dt className={EYEBROW}>{t("open")}</dt>
          <dd className="font-mono font-semibold">{money(open)}</dd>
        </div>
      </dl>
      {invoice.payments.length > 0 && (
        <ul className="divide-y divide-foreground/10 border-y border-foreground/10 text-sm">
          {invoice.payments.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2">
              <span className="w-24 font-mono text-xs">
                {formatDate(p.date, locale)}
              </span>
              <span className="flex-1 truncate">
                {tm(p.method)}
                {p.note && (
                  <span className="text-muted-foreground"> · {p.note}</span>
                )}
              </span>
              <span className="font-mono">{money(p.amountCents)}</span>
              {editable && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={t("removePayment")}
                  onClick={() => remove.mutate(p.id, { onError })}
                >
                  <Trash2 />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable && open > 0 && (
        <PaymentForm
          invoiceId={invoice.id}
          currency={invoice.currency}
          open={open}
          onError={onError}
        />
      )}
    </Panel>
  );
}

function PaymentForm({
  invoiceId,
  currency,
  open,
  onError,
}: {
  invoiceId: string;
  currency: string;
  open: number;
  onError: (e: unknown) => void;
}) {
  const t = useTranslations("invoices.activity");
  const tm = useTranslations("invoices.paymentMethod");
  const [status, announce] = useActionStatus();
  const message = useValidationMessage();
  const form = useForm<PaymentInput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      date: today(),
      amountCents: open,
      method: "pix",
      note: "",
    },
  });
  const record = useInvoiceMutation((p: PaymentInput) =>
    api.recordPayment(invoiceId, p),
  );
  const { errors } = form.formState;

  return (
    <form
      className="grid grid-cols-2 gap-3 sm:grid-cols-[9rem_9rem_minmax(0,1fr)]"
      onSubmit={form.handleSubmit((p) =>
        record.mutate(p, {
          onSuccess: () => {
            announce(t("paymentRecorded"));
            form.reset({
              date: today(),
              amountCents: 0,
              method: "pix",
              note: "",
            });
          },
          onError,
        }),
      )}
    >
      <Field>
        <FieldLabel htmlFor="pay-amount">
          {t("amount", { currency })}
        </FieldLabel>
        <Controller
          control={form.control}
          name="amountCents"
          render={({ field }) => (
            <Input
              id="pay-amount"
              type="number"
              min={0}
              step="0.01"
              className="font-mono"
              defaultValue={field.value / 100}
              onChange={(e) =>
                field.onChange(Math.round(e.target.valueAsNumber * 100))
              }
            />
          )}
        />
        {errors.amountCents && (
          <FieldError>{message(errors.amountCents.message)}</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="pay-date">{t("date")}</FieldLabel>
        <Input id="pay-date" type="date" {...form.register("date")} />
      </Field>
      <Field className="col-span-2 sm:col-span-1">
        <FieldLabel>{t("method")}</FieldLabel>
        <Controller
          control={form.control}
          name="method"
          render={({ field }) => (
            <Select
              items={Object.fromEntries(PAYMENT_METHODS.map((m) => [m, tm(m)]))}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {PAYMENT_METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {tm(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <Input
        aria-label={t("note")}
        placeholder={t("note")}
        className="col-span-2 sm:col-span-2"
        {...form.register("note")}
      />
      <Button type="submit" className={CTA} disabled={record.isPending}>
        {t("record")}
      </Button>
      <ActionStatus status={status} className="col-span-full" />
    </form>
  );
}

function PublicLink({
  invoice,
  canManage,
  onError,
}: {
  invoice: Invoice;
  canManage: boolean;
  onError: (e: unknown) => void;
}) {
  const t = useTranslations("invoices.activity");
  const [status, announce] = useActionStatus();
  const format = useFormatter();
  const link = useInvoiceMutation((action: "revoke" | "regenerate") =>
    api.setPublicLink(invoice.id, action),
  );
  const [confirm, setConfirm] = useState(false);
  const url = invoice.publicToken
    ? `${window.location.origin}/f/${invoice.publicToken}`
    : null;

  return (
    <Panel title={t("link")}>
      {url ? (
        <code className="break-all font-mono text-xs">{url}</code>
      ) : (
        <p className="text-sm text-muted-foreground">{t("linkRevoked")}</p>
      )}
      <p className="text-sm">
        {invoice.viewedAt
          ? t("viewedAt", {
              when: format.relativeTime(new Date(invoice.viewedAt), new Date()),
            })
          : t("notViewed")}
      </p>
      {invoice.approval && (
        <p className="text-sm">
          {t("approvedBy", {
            name: invoice.approval.name,
            when: format.dateTime(new Date(invoice.approval.at), {
              dateStyle: "short",
              timeStyle: "short",
            }),
          })}
        </p>
      )}
      {invoice.status === "rejected" && (
        <p className="text-sm">
          {t("rejected")}
          {invoice.rejectionReason && `: “${invoice.rejectionReason}”`}
        </p>
      )}
      {canManage && canManageLink(invoice) && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            className={CTA}
            disabled={link.isPending}
            onClick={() =>
              link.mutate("regenerate", {
                onSuccess: () => announce(t("regenerated")),
                onError,
              })
            }
          >
            {t(url ? "regenerate" : "reactivate")}
          </Button>
          {url && (
            <Button
              variant="destructive"
              size="sm"
              className={CTA}
              disabled={link.isPending}
              onBlur={() => setConfirm(false)}
              onClick={() => {
                if (!confirm) return setConfirm(true);
                link.mutate("revoke", {
                  onSuccess: () => announce(t("revoked")),
                  onError,
                });
              }}
            >
              {confirm ? t("confirmRevoke") : t("revoke")}
            </Button>
          )}
        </div>
      )}
      <ActionStatus status={status} />
    </Panel>
  );
}

function Timeline({ invoice }: { invoice: Invoice }) {
  const t = useTranslations("invoices.activity");
  const te = useTranslations("invoices.event");
  const format = useFormatter();
  const locale = useLocale();
  const events = [...invoice.events].reverse();
  return (
    <Panel title={t("history")}>
      <ol className="flex flex-col gap-2 text-sm">
        {events.map((e) => (
          <li key={`${e.type}-${e.at}`} className="flex gap-3">
            <span className="w-28 shrink-0 font-mono text-xs text-muted-foreground">
              {format.dateTime(new Date(e.at), {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </span>
            <span>
              {te(e.type)}
              {e.detail &&
                (e.type === "payment"
                  ? ` · ${formatCurrency(Number(e.detail), invoice.currency, locale)}`
                  : ` · ${e.detail}`)}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
