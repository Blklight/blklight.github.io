"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { type FieldError as RhfFieldError, useForm } from "react-hook-form";
import {
  ActionStatus,
  CTA,
  EYEBROW,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
} from "@/components/page-actions";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import * as api from "@/features/invoices/api";
import { ConfirmDialog } from "@/features/invoices/components/confirm-dialog";
import {
  InvoicesShell,
  PageHeader,
  Panel,
  SectionTitle,
} from "@/features/invoices/components/ui";
import { formatCurrency } from "@/features/invoices/format";
import { useCanManage, useInvoiceOwnerStore } from "@/features/invoices/owner";
import {
  useClients,
  useInvoiceMutation,
  useInvoices,
} from "@/features/invoices/queries";
import { isPending, totalCents } from "@/features/invoices/rules";
import { clientSchema } from "@/features/invoices/schema";
import type {
  Client,
  ClientInput,
  Invoice,
  OwnerKey,
} from "@/features/invoices/types";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { cn } from "@/lib/utils";

const EMPTY: ClientInput = {
  name: "",
  email: "",
  taxId: "",
  address: "",
  notes: "",
};

export default function ClientsPage() {
  return (
    <InvoicesShell>
      <Clients />
    </InvoicesShell>
  );
}

interface ClientSummary {
  docs: number;
  pending: Map<string, number>;
  last: string | null;
}

/** Per client: document count, unpaid total per currency, last activity. */
function summarize(invoices: Invoice[]) {
  const map = new Map<string, ClientSummary>();
  for (const i of invoices) {
    if (!i.clientId) continue;
    const s = map.get(i.clientId) ?? {
      docs: 0,
      pending: new Map(),
      last: null,
    };
    s.docs++;
    if (isPending(i))
      s.pending.set(
        i.currency,
        (s.pending.get(i.currency) ?? 0) + totalCents(i),
      );
    if (!s.last || i.updatedAt > s.last) s.last = i.updatedAt;
    map.set(i.clientId, s);
  }
  return map;
}

function Clients() {
  const t = useTranslations("invoices.clients");
  const locale = useLocale();
  const format = useFormatter();
  const owner = useInvoiceOwnerStore((s) => s.owner);
  const canManage = useCanManage(owner);
  const clients = useClients(owner);
  const invoices = useInvoices(owner, "all");
  // null = closed, "new" = create form, otherwise the client being edited.
  const [editing, setEditing] = useState<Client | "new" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const remove = useInvoiceMutation((id: string) =>
    api.deleteClient(owner, id),
  );
  const summary = summarize(invoices.data ?? []);
  const [status, announce] = useActionStatus();

  return (
    <div className="px-4 py-10 md:px-8">
      <PageHeader
        eyebrow={
          <Link href="/invoices" className="hover:underline underline-offset-4">
            {t("back")}
          </Link>
        }
        title={t("title")}
        actions={
          <button
            type="button"
            data-primary
            className={PRIMARY}
            onClick={() => setEditing("new")}
          >
            {t("new")}
            <PrimaryArrow />
          </button>
        }
      />
      <ActionStatus status={status} className="-mt-6 mb-8" />

      <ConfirmDialog
        kind={confirmId ? "client" : null}
        pending={remove.isPending}
        onClose={() => setConfirmId(null)}
        onConfirm={() =>
          confirmId &&
          remove.mutate(confirmId, {
            onSuccess: () => setConfirmId(null),
            onError: () => announce(t("deleteError"), "error"),
          })
        }
      />

      {/* List | form beside it while editing (stacked on small screens, form first). */}
      <div
        className={cn(
          "grid gap-8",
          editing && "xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]",
        )}
      >
        {editing && (
          <div className="min-w-0 xl:order-2">
            <div className="xl:sticky xl:top-4">
              <ClientForm
                key={editing === "new" ? "new" : editing.id}
                client={editing === "new" ? null : editing}
                owner={owner}
                onDone={() => setEditing(null)}
                announce={announce}
              />
            </div>
          </div>
        )}

        <section className="min-w-0">
          <SectionTitle>
            {t("listTitle", { count: clients.data?.length ?? 0 })}
          </SectionTitle>
          {/* Opaque card, same as the dashboard list. */}
          <div className="mr-2 border border-foreground bg-light px-4 shadow-pop-bl-static [--shadow-pop-color:var(--foreground)] background-texture dark:bg-dark book:bg-sepia">
            {clients.data?.length === 0 ? (
              <p className="py-10 text-sm text-muted-foreground">
                {t("empty")}
              </p>
            ) : (
              <>
                <div
                  aria-hidden
                  className={cn(
                    CLIENT_GRID,
                    "hidden border-b border-foreground pt-3 pb-2 sm:grid",
                    EYEBROW,
                  )}
                >
                  <span>{t("name")}</span>
                  <span>{t("documents")}</span>
                  <span className="text-right">{t("pending")}</span>
                  <span />
                </div>
                <ul className="divide-y divide-border">
                  {clients.data?.map((c) => {
                    const s = summary.get(c.id);
                    const pending = [...(s?.pending ?? [])].filter(
                      ([, v]) => v > 0,
                    );
                    const pendingText =
                      pending.length === 0
                        ? "—"
                        : pending
                            .map(([cur, v]) => formatCurrency(v, cur, locale))
                            .join(" + ");
                    return (
                      <li
                        key={c.id}
                        className={cn(
                          CLIENT_GRID,
                          "items-center gap-y-1 py-3.5",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{c.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {[c.email, c.taxId].filter(Boolean).join(" · ") ||
                              "—"}
                          </p>
                        </div>
                        <p className="font-mono text-sm">
                          {s?.docs ?? 0}
                          {s?.last && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              {format.relativeTime(
                                new Date(s.last),
                                new Date(),
                              )}
                            </span>
                          )}
                        </p>
                        <p className="font-mono text-sm font-semibold tabular-nums sm:text-right">
                          <span className="text-xs font-normal text-muted-foreground sm:hidden">
                            {t("pending")}:{" "}
                          </span>
                          {pendingText}
                        </p>
                        <div className="flex gap-2 sm:justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            className={CTA}
                            onClick={() => setEditing(c)}
                          >
                            {t("edit")}
                          </Button>
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className={cn(
                                CTA,
                                "text-crimson-600 hover:text-crimson-700 dark:text-crimson-400",
                              )}
                              onClick={() => setConfirmId(c.id)}
                            >
                              {t("delete")}
                            </Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Shared by the column header and every row. */
const CLIENT_GRID =
  "grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_10rem_10rem_11rem] sm:gap-x-4";

function ClientForm({
  client,
  owner,
  onDone,
  announce,
}: {
  client: Client | null;
  owner: OwnerKey;
  onDone: () => void;
  announce: (text: string, tone?: "ok" | "error") => void;
}) {
  const t = useTranslations("invoices.clients");
  const message = useValidationMessage();
  const form = useForm<ClientInput>({
    resolver: zodResolver(clientSchema),
    defaultValues: client ?? EMPTY,
  });
  const save = useInvoiceMutation((input: ClientInput) =>
    client
      ? api.updateClient(owner, client.id, input)
      : api.createClient(owner, input),
  );
  const err = (e?: RhfFieldError) =>
    e && <FieldError>{message(e.message)}</FieldError>;
  const { errors } = form.formState;

  return (
    <form
      onSubmit={form.handleSubmit((input) =>
        save.mutate(input, {
          onSuccess: () => {
            announce(t("saved"));
            onDone();
          },
          onError: () => announce(t("saveError"), "error"),
        }),
      )}
    >
      <Panel title={client ? t("editTitle") : t("newTitle")}>
        <FieldGroup className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="c-name">{t("name")}</FieldLabel>
            <Input id="c-name" {...form.register("name")} />
            {err(errors.name)}
          </Field>
          <Field>
            <FieldLabel htmlFor="c-email">{t("email")}</FieldLabel>
            <Input id="c-email" type="email" {...form.register("email")} />
            {err(errors.email)}
          </Field>
          <Field>
            <FieldLabel htmlFor="c-tax">{t("taxId")}</FieldLabel>
            <Input id="c-tax" {...form.register("taxId")} />
            {err(errors.taxId)}
          </Field>
          <Field>
            <FieldLabel htmlFor="c-address">{t("address")}</FieldLabel>
            <Textarea id="c-address" {...form.register("address")} />
            {err(errors.address)}
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="c-notes">{t("notes")}</FieldLabel>
            <Textarea id="c-notes" {...form.register("notes")} />
            {err(errors.notes)}
          </Field>
        </FieldGroup>
        <div className="flex gap-2">
          <button type="submit" className={PRIMARY} disabled={save.isPending}>
            {t("save")}
            <PrimaryArrow />
          </button>
          <Button type="button" variant="outline" onClick={onDone}>
            {t("cancel")}
          </Button>
        </div>
      </Panel>
    </form>
  );
}
