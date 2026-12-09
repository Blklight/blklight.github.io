"use client";

import {
  Calculator as CalculatorIcon,
  MoreHorizontal,
  Palette,
  Plus,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  InvoiceKind,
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

export function InvoicesPage() {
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
      {/* Fixed width: switching to a long organization name must not shove the buttons beside it. */}
      <SelectTrigger
        size="sm"
        aria-label={t("owner")}
        className="w-52 justify-between gap-1 rounded-xs px-2 font-mono text-xs uppercase tracking-wider *:data-[slot=select-value]:block *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate"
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
  const [filter, setFilter] = useState<InvoiceFilter>("all");
  const tEditor = useTranslations("invoices.editor");
  const router = useRouter();
  const [status, announce] = useActionStatus();
  const [query, setQuery] = useState("");
  const owner = useInvoiceOwnerStore((s) => s.owner);
  // Created on click, never on page load: a reload or prefetch can't spawn empty drafts.
  const create = useInvoiceMutation((kind: InvoiceKind) =>
    api.createInvoice({ owner, kind, projectName: "" }),
  );
  const newDraft = (kind: InvoiceKind) =>
    create.mutate(kind, {
      onSuccess: (inv) => router.push(`/invoices/${inv.id}`),
      onError: () => announce(tEditor("createError"), "error"),
    });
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
            <Link href="/invoices/clients" className={TOOL}>
              <Users className="size-3.5" aria-hidden />
              {t("clients")}
            </Link>
            <Link href="/invoices/brand" className={TOOL}>
              <Palette className="size-3.5" aria-hidden />
              {t("brand")}
            </Link>
            <Link href="/invoices/calculator" className={TOOL}>
              <CalculatorIcon className="size-3.5" aria-hidden />
              {t("calculator")}
            </Link>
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
            <button
              type="button"
              disabled={create.isPending}
              onClick={() => newDraft("invoice")}
              className={cn(
                buttonVariants({ variant: "outline" }),
                CTA,
                "h-10",
              )}
            >
              <Plus className="size-4" />
              {t("newInvoice")}
            </button>
            <button
              type="button"
              disabled={create.isPending}
              onClick={() => newDraft("quote")}
              data-primary
              className={PRIMARY}
            >
              {t("newQuote")}
              <PrimaryArrow />
            </button>
          </>
        }
      />

      <div className="flex min-w-0 flex-col gap-10">
        {/* One strip of numbers; the receivable cell is inverted to lead. */}
        <dl className="mr-2 grid gap-px border border-foreground bg-foreground shadow-pop-bl-static [--shadow-pop-color:var(--foreground)] grid-cols-2 lg:grid-cols-4">
          <div className="letterhead-grain-noise letterhead-grain-overlay relative col-span-2 overflow-hidden bg-foreground p-4 text-background sm:p-5 lg:col-span-1">
            <dt className="font-mono text-xs uppercase tracking-wider text-background/70">
              {t("receivable")}
            </dt>
            <dd className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums">
              {formatCurrency(main.receivableCents, main.currency)}
            </dd>
            {others.some((o) => o.receivableCents > 0) && (
              <dd className="mt-1 font-mono text-xs text-background/70">
                {others
                  .filter((o) => o.receivableCents > 0)
                  .map(
                    (o) => `+ ${formatCurrency(o.receivableCents, o.currency)}`,
                  )
                  .join("  ")}
              </dd>
            )}
            {converted.length > 0 && rates.data && (
              <dd className="mt-2 font-mono text-xs text-background/70">
                {t("ratesNote", {
                  currencies: converted.join(", "),
                  date: formatDate(rates.data.date, locale),
                })}
              </dd>
            )}
          </div>
          {[
            {
              label: t("overdue"),
              value: formatCurrency(main.overdueCents, main.currency),
              hint: t("overdueCount", { count: main.overdueCount }),
              alert: main.overdueCount > 0,
            },
            {
              label: t("receivedThisMonth"),
              value: formatCurrency(main.receivedThisMonthCents, main.currency),
            },
            {
              label: t("openQuotes"),
              value: String(stats.data?.openQuotes ?? 0),
              wide: true,
            },
          ].map((tile) => (
            <div
              key={tile.label}
              className={cn(
                "background-texture texture-item min-w-0 bg-light p-4 dark:bg-dark book:bg-sepia sm:p-5",
                tile.wide && "col-span-2 lg:col-span-1",
              )}
            >
              <dt className={EYEBROW}>{tile.label}</dt>
              <dd
                className={cn(
                  "mt-2 font-mono text-xl font-bold tracking-tight tabular-nums sm:text-2xl",
                  tile.alert && "text-crimson-600 dark:text-crimson-400",
                )}
              >
                {tile.value}
              </dd>
              {tile.hint && (
                <dd className="mt-1 text-xs text-muted-foreground">
                  {tile.hint}
                </dd>
              )}
            </div>
          ))}
        </dl>

        {(upcoming.length > 0 || awaiting.length > 0) && (
          <section
            aria-label={t("attention")}
            className="grid gap-8 md:grid-cols-2"
          >
            {upcoming.length > 0 && (
              <SideList title={t("upcoming")} items={upcoming} />
            )}
            {awaiting.length > 0 && (
              <SideList title={t("awaiting")} items={awaiting} />
            )}
          </section>
        )}

        <section>
          <SectionTitle>{t("documents")}</SectionTitle>
          <ActionStatus status={status} className="-mt-2 mb-3" />
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={filter}
              onValueChange={(v) => setFilter(v as InvoiceFilter)}
            >
              {/* Segmented, ink on paper: muted tabs vanished on the light and book textures. */}
              <TabsList className="h-auto flex-wrap justify-start gap-0 overflow-hidden rounded-xs border border-foreground bg-transparent p-0 group-data-horizontal/tabs:h-auto">
                {FILTERS.map((f) => (
                  <TabsTrigger
                    key={f}
                    value={f}
                    className="h-9 flex-none rounded-none border-0 px-3 font-mono text-xs uppercase tracking-wider text-foreground/80 hover:bg-foreground/10 hover:text-foreground data-active:bg-foreground data-active:text-background data-active:shadow-none dark:text-foreground/80 dark:hover:text-foreground dark:data-active:border-0 dark:data-active:bg-foreground dark:data-active:text-background"
                  >
                    {t(`filter.${f}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-72">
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

          {/* Opaque card: the list over the grid texture was hard to read. */}
          <div className="mr-2 border border-foreground bg-light px-4 shadow-pop-bl-static [--shadow-pop-color:var(--foreground)] background-texture dark:bg-dark book:bg-sepia">
            {list.data && rows.length === 0 ? (
              <div className="flex flex-col items-start gap-3 py-10">
                <p className="font-mono text-lg font-bold uppercase tracking-wide">
                  {t("emptyTitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t(q ? "noMatches" : "emptyDescription")}
                </p>
              </div>
            ) : (
              <div>
                <div
                  aria-hidden
                  className={cn(
                    ROW_GRID,
                    "hidden border-b border-foreground pt-3 pb-2 sm:grid",
                    EYEBROW,
                  )}
                >
                  <span>{t("col.number")}</span>
                  <span>{t("col.document")}</span>
                  <span>{t("col.due")}</span>
                  <span className="text-right">{t("col.total")}</span>
                  <span className="text-right">{t("col.status")}</span>
                  <span />
                </div>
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
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Small bordered tool link, same box as the owner switch beside it. */
const TOOL =
  "inline-flex h-8 items-center gap-1.5 rounded-xs border border-input px-2 text-foreground hover:bg-foreground/10";

/** Shared by the column header and every row so they line up. */
const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_2rem] gap-x-4 sm:grid-cols-[5rem_minmax(0,1fr)_11rem_8rem_6.5rem_2rem]";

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

function SideList({ title, items }: { title: string; items: Invoice[] }) {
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
