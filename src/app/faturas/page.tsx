"use client";

import { ArrowRight, MoreHorizontal, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FilletCard } from "@/components/ui/fillet-card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import * as api from "@/features/invoices/api";
import { ConfirmDialog } from "@/features/invoices/components/confirm-dialog";
import {
  StatusBadge,
  useDocumentCode,
} from "@/features/invoices/components/status-badge";
import {
  ActionStatus,
  CTA,
  EYEBROW,
  InvoicesShell,
  PageHeader,
  PRIMARY,
  PrimaryArrow,
  SectionTitle,
  useActionStatus,
} from "@/features/invoices/components/ui";
import { formatCurrency, formatDate } from "@/features/invoices/format";
import {
  useCanManage,
  useInvoiceOwnerStore,
  useOwnerOptions,
} from "@/features/invoices/owner";
import {
  useBrand,
  useClients,
  useInvoiceMutation,
  useInvoiceStats,
  useInvoices,
  useRates,
} from "@/features/invoices/queries";
import { convertTotals } from "@/features/invoices/rates";
import {
  canConvert,
  canSetStatus,
  daysUntil,
  isOverdue,
  isPending,
  totalCents,
} from "@/features/invoices/rules";
import type {
  Invoice,
  InvoiceFilter,
  OwnerKey,
} from "@/features/invoices/types";
import { cn } from "@/lib/utils";

const FILTERS: InvoiceFilter[] = [
  "all",
  "quotes",
  "invoices",
  "pending",
  "overdue",
];

export default function InvoicesPage() {
  return (
    <InvoicesShell>
      <InvoicesDashboard />
    </InvoicesShell>
  );
}

/** Personal or one organization: everything below (brand, clients, numbering) follows it. */
function OwnerSwitch() {
  const t = useTranslations("invoices.dashboard");
  const { owner, setOwner } = useInvoiceOwnerStore();
  const { options } = useOwnerOptions();
  if (options.length < 2) return null;
  const label = (o: (typeof options)[number]) => o.name ?? t("personal");
  return (
    <Select
      items={Object.fromEntries(options.map((o) => [o.key, label(o)]))}
      value={owner}
      onValueChange={(v) => v && setOwner(v as OwnerKey)}
    >
      <SelectTrigger
        aria-label={t("owner")}
        className="h-7 gap-1 rounded-xs px-2 font-mono text-xs uppercase tracking-wider"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.key} value={o.key}>
            {label(o)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function useDueLabel() {
  const t = useTranslations("invoices.dashboard");
  return (i: Invoice) => {
    if (i.kind !== "invoice" || !i.dueDate || !isPending(i)) return null;
    const d = daysUntil(i.dueDate);
    if (d < 0) return t("overdueBy", { days: -d });
    if (d === 0) return t("dueToday");
    return t("dueIn", { days: d });
  };
}

function InvoicesDashboard() {
  const t = useTranslations("invoices.dashboard");
  const locale = useLocale();
  const format = useFormatter();
  const [filter, setFilter] = useState<InvoiceFilter>("all");
  const [status, announce] = useActionStatus();
  const [query, setQuery] = useState("");
  const owner = useInvoiceOwnerStore((s) => s.owner);
  const list = useInvoices(owner, filter);
  const all = useInvoices(owner, "all");
  const stats = useInvoiceStats(owner);
  const clients = useClients(owner);
  const brand = useBrand(owner);

  const clientName = (i: Invoice) =>
    i.clientSnapshot?.name ??
    clients.data?.find((c) => c.id === i.clientId)?.name ??
    "";
  const q = query.trim().toLocaleLowerCase();
  const rows = (list.data ?? []).filter(
    (i) =>
      !q || `${i.projectName} ${clientName(i)}`.toLocaleLowerCase().includes(q),
  );

  const mainCurrency = brand.data?.currency ?? "BRL";
  const byCurrency = stats.data?.byCurrency ?? [];
  // Rates are fetched only when another currency is in play.
  const needsRates = byCurrency.some((c) => c.currency !== mainCurrency);
  const rates = useRates(mainCurrency, needsRates);
  const {
    total: main,
    converted,
    apart: others,
  } = convertTotals(byCurrency, mainCurrency, rates.data ?? null);

  const upcoming = (all.data ?? [])
    .filter((i) => isPending(i) && i.dueDate)
    .sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string))
    .slice(0, 5);
  const awaiting = (all.data ?? [])
    .filter((i) => i.kind === "quote" && i.status === "sent")
    .slice(0, 5);

  return (
    <div className="px-4 py-10 md:px-8 animate-fade-in">
      <PageHeader
        eyebrow={
          <span className="flex flex-wrap items-center gap-3">
            <OwnerSwitch />
            <span className="first-letter:uppercase">
              {format.dateTime(new Date(), { dateStyle: "full" })}
            </span>
          </span>
        }
        title={
          <>
            {t("title")}
            <span className="text-blklight-500 dark:text-blklight-400">.</span>
          </>
        }
        actions={
          <>
            <Link
              href="/faturas/clientes"
              className={cn(
                buttonVariants({ variant: "outline" }),
                CTA,
                "h-10",
              )}
            >
              {t("clients")}
            </Link>
            <Link
              href="/faturas/marca"
              className={cn(
                buttonVariants({ variant: "outline" }),
                CTA,
                "h-10",
              )}
            >
              {t("brand")}
            </Link>
            <Link
              href="/faturas/novo?kind=invoice"
              className={cn(
                buttonVariants({ variant: "outline" }),
                CTA,
                "h-10",
              )}
            >
              <Plus className="size-4" />
              {t("newInvoice")}
            </Link>
            <Link href="/faturas/novo?kind=quote" className={PRIMARY}>
              {t("newQuote")}
              <PrimaryArrow />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-10">
          <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <FilletCard
              corners={["tr", "bl"]}
              size="lg"
              radius={6}
              rounded={2}
              bordered={false}
              className="relative min-h-48 overflow-hidden bg-dark text-light"
            >
              <div className="flex h-full min-h-[inherit] flex-col p-6 md:p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-light/60">
                  {t("receivable")}
                </p>
                <p className="mt-3 font-mono text-4xl font-bold tracking-tight tabular-nums text-cyber-yellow-400 md:text-5xl">
                  {formatCurrency(main.receivableCents, main.currency)}
                </p>
                {others.length > 0 && (
                  <p className="mt-2 font-mono text-xs text-light/70">
                    {others
                      .filter((o) => o.receivableCents > 0)
                      .map(
                        (o) =>
                          `+ ${formatCurrency(o.receivableCents, o.currency)}`,
                      )
                      .join("  ")}
                  </p>
                )}
                {converted.length > 0 && rates.data && (
                  <p className="mt-auto pt-6 font-mono text-xs uppercase tracking-wider text-light/60">
                    {t("ratesNote", {
                      currencies: converted.join(", "),
                      date: formatDate(rates.data.date, locale),
                    })}
                  </p>
                )}
              </div>
            </FilletCard>
            <dl className="grid grid-cols-1 gap-px border border-foreground/20 bg-foreground/20 sm:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  label: t("overdue"),
                  value: formatCurrency(main.overdueCents, main.currency),
                  hint: t("overdueCount", { count: main.overdueCount }),
                  alert: main.overdueCount > 0,
                },
                {
                  label: t("receivedThisMonth"),
                  value: formatCurrency(
                    main.receivedThisMonthCents,
                    main.currency,
                  ),
                },
                {
                  label: t("openQuotes"),
                  value: String(stats.data?.openQuotes ?? 0),
                },
              ].map((tile) => (
                <div
                  key={tile.label}
                  className="bg-light p-4 dark:bg-dark book:bg-sepia"
                >
                  <dt className={EYEBROW}>{tile.label}</dt>
                  <dd
                    className={cn(
                      "mt-1 font-mono text-2xl font-bold tracking-tight tabular-nums",
                      tile.alert && "text-red-600",
                    )}
                  >
                    {tile.value}
                  </dd>
                  {tile.hint && (
                    <dd className="text-xs text-muted-foreground">
                      {tile.hint}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </section>

          <section>
            <SectionTitle>{t("documents")}</SectionTitle>
            <ActionStatus status={status} className="-mt-2 mb-3" />
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <Tabs
                value={filter}
                onValueChange={(v) => setFilter(v as InvoiceFilter)}
              >
                {/* Segmented, ink on paper: muted tabs vanished on the light and book textures. */}
                <TabsList className="h-auto flex-wrap justify-start gap-0 rounded-xs border border-foreground bg-transparent p-0">
                  {FILTERS.map((f) => (
                    <TabsTrigger
                      key={f}
                      value={f}
                      className="h-8 flex-none rounded-none border-0 px-3 font-mono text-xs uppercase tracking-wider text-foreground/80 hover:bg-foreground/10 hover:text-foreground data-active:bg-foreground data-active:text-background data-active:shadow-none dark:text-foreground/80 dark:hover:text-foreground dark:data-active:border-0 dark:data-active:bg-foreground dark:data-active:text-background"
                    >
                      {t(`filter.${f}`)}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("search")}
                  aria-label={t("search")}
                  className="pl-8"
                />
              </div>
            </div>

            {list.data && rows.length === 0 ? (
              <div className="flex flex-col items-start gap-3 py-10">
                <p className="font-mono text-lg font-bold uppercase tracking-wide">
                  {t("emptyTitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t(q ? "noMatches" : "emptyDescription")}
                </p>
                {!q && (
                  <Link
                    href="/faturas/novo?kind=quote"
                    className={cn(buttonVariants({ variant: "outline" }), CTA)}
                  >
                    {t("newQuote")}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {rows.map((inv) => (
                  <InvoiceRow
                    key={inv.id}
                    invoice={inv}
                    clientName={clientName(inv)}
                    announce={announce}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-10">
          <SideList
            title={t("upcoming")}
            empty={t("upcomingEmpty")}
            items={upcoming}
          />
          <SideList
            title={t("awaiting")}
            empty={t("awaitingEmpty")}
            items={awaiting}
          />
        </aside>
      </div>
    </div>
  );
}

function InvoiceRow({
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
  const [confirmPaid, setConfirmPaid] = useState(false);
  const href = `/faturas/${invoice.id}`;
  const onError = (e: unknown) =>
    announce(
      e instanceof api.InvoiceApiError ? tErr(e.code) : tErr("generic"),
      "error",
    );

  return (
    <li className="group relative flex items-center gap-4 py-3.5">
      <span className="w-20 shrink-0 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {documentCode(invoice.kind, invoice.number)}
      </span>
      <span className="min-w-0 flex-1">
        {/* Stretched link: the whole row opens the document; the menu stays above it. */}
        <Link
          href={href}
          className="block truncate font-medium outline-none after:absolute after:inset-0 group-hover:underline underline-offset-4 focus-visible:after:outline-2 focus-visible:after:outline-foreground"
        >
          {invoice.projectName || tDoc("untitled")}
        </Link>
        <span className="block truncate text-xs text-muted-foreground">
          {clientName || t("noClient")}
        </span>
      </span>
      <span className="hidden shrink-0 flex-col items-end sm:flex">
        <span className="font-mono font-semibold">
          {formatCurrency(totalCents(invoice), invoice.currency, locale)}
        </span>
        {dueLabel && (
          <span
            className={cn(
              "text-xs",
              isOverdue(invoice) ? "text-red-600" : "text-muted-foreground",
            )}
          >
            {dueLabel}
          </span>
        )}
      </span>
      <span className="w-24 shrink-0 text-right">
        <StatusBadge invoice={invoice} />
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("actions")}
          className="relative z-10 flex size-8 items-center justify-center rounded-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-foreground"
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
                onSuccess: (c) => router.push(`/faturas/${c.id}`),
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
                  onSuccess: (c) => router.push(`/faturas/${c.id}`),
                  onError,
                })
              }
            >
              {tEditor("convert")}
            </DropdownMenuItem>
          )}
          {canSetStatus(invoice, "paid") && canManage && (
            <DropdownMenuItem onClick={() => setConfirmPaid(true)}>
              {tEditor("markPaid")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        kind={confirmPaid ? "paid" : null}
        pending={markPaid.isPending}
        onClose={() => setConfirmPaid(false)}
        onConfirm={() =>
          markPaid.mutate(undefined, {
            onSuccess: () => setConfirmPaid(false),
            onError,
          })
        }
      />
    </li>
  );
}

function SideList({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: Invoice[];
}) {
  const t = useTranslations("invoices.doc");
  const locale = useLocale();
  const dueLabel = useDueLabel();
  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((i) => (
            <li key={i.id}>
              <Link
                href={`/faturas/${i.id}`}
                className="group flex items-center gap-3 rounded-xs py-2 outline-none focus-visible:outline-2 focus-visible:outline-foreground"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0",
                    isOverdue(i) ? "bg-red-600" : "bg-cyber-yellow-400",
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
      )}
    </section>
  );
}
