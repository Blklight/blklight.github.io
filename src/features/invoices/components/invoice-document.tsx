"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  DocumentFooterRenderer,
  DocumentHeaderRenderer,
} from "@/components/document/letterhead-renderer";
import {
  defaultDesignDocumentFooter,
  defaultDesignDocumentHeader,
} from "@/features/documents/design/defaults";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { derivePaperDesign } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import { COMPLEXITY_MULTIPLIER } from "../calc";
import { clientLines } from "../client-lines";
import { formatCurrency, formatDate, formatHours } from "../format";
import { daysUntil, totalsOf } from "../rules";
import type { PublicInvoice } from "../types";
import { PixBlock } from "./pix-block";
import { useDocumentCode } from "./status-badge";

const LABEL =
  "font-mono text-xs uppercase tracking-wider text-muted-foreground";

/**
 * The document the client receives, built as a published article by default:
 * same paper (grain + optional dots/grid), Blklight header and footer presets,
 * title scale. A4 proportions; editor preview, public link and print match.
 */
export function InvoiceDocument({ view }: { view: PublicInvoice }) {
  const t = useTranslations("invoices.doc");
  const documentCode = useDocumentCode();
  const locale = useLocale();
  const money = (c: number) => formatCurrency(c, view.currency, locale);
  const qtyOf = (item: (typeof view.items)[number]) =>
    item.type === "hourly"
      ? formatHours(item.hours * COMPLEXITY_MULTIPLIER[item.complexity], locale)
      : item.quantity;
  const totals = totalsOf(view);
  // Money as the client sees it (private contingency folded into the items).
  const shown = clientLines(view);
  const openAmount = Math.max(0, totals.totalCents - view.paidCents);
  const settled = view.status === "paid" || view.status === "void";
  const overdueDays =
    view.kind === "invoice" &&
    view.status === "sent" &&
    view.dueDate &&
    openAmount > 0
      ? -daysUntil(view.dueDate)
      : 0;
  const { brand, client } = view;
  const code = documentCode(view.kind, view.number);
  const { paperTexture, textureStyle } = derivePaperDesign({
    typography: "sans",
    paperStyle: null,
    paperTexture: {
      type: brand?.paperTexture ?? "none",
      size: 20,
      opacity: 0.12,
    },
  });

  const meta: [string, string][] = [
    [t("issued"), formatDate(view.issueDate, locale)],
    ...(view.validUntil
      ? [
          [t("validUntil"), formatDate(view.validUntil, locale)] as [
            string,
            string,
          ],
        ]
      : []),
    ...(view.dueDate
      ? [[t("dueDate"), formatDate(view.dueDate, locale)] as [string, string]]
      : []),
    [t("currency"), view.currency],
  ];

  const surface = {
    paperColors: null,
    paperTexture,
    textureStyle,
    // Same two grains as an article paper.
    grains: ["background-texture", "texture-item"],
  };

  return (
    <>
      {/* Print only: a fixed layer repeats on every printed page, so each sheet gets the
          full paper (color, grain, texture) edge to edge, not just the first one. */}
      <PaperSurface
        {...surface}
        className="pointer-events-none fixed inset-0 -z-10 hidden bg-background [-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:block print:border-0"
      >
        {null}
      </PaperSurface>
      <PaperSurface
        as="article"
        {...surface}
        // Print = preview: exact keeps the dark letterhead, footer and total bar. In print the
        // paper itself comes from the fixed layer above, so this box goes transparent.
        // The page has no margin (see PRINT_A4); the 14mm are padding cloned on every page.
        className="w-full bg-background [-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:border-0 print:!bg-transparent print:before:hidden print:after:hidden print:[&>.absolute]:hidden"
        // shrink-0: the A4 height must never squeeze the letterhead or the table.
        // A4 ratio on the content, not the root: the root clips overflow, which would cut long documents.
        contentClassName="flex aspect-[210/297] flex-col p-5 sm:p-8 md:p-10 print:aspect-auto print:min-h-[297mm] print:p-[14mm] print:[box-decoration-break:clone] print:[-webkit-box-decoration-break:clone] print:[&_tr]:break-inside-avoid [&>*]:shrink-0"
      >
        <DocumentHeaderRenderer
          header={{
            ...defaultDesignDocumentHeader,
            lines: [
              brand?.businessName || t("yourBrand"),
              `${t(view.kind)} · ${code}`,
            ],
          }}
          className="mb-8"
        />

        <p className={LABEL}>{t(view.kind)}</p>
        <h1 className="mt-1 mb-3 font-sans text-3xl font-bold tracking-tight">
          {view.projectName || t("untitled")}
        </h1>
        {/* Payment state, also on the printed copy: paid works as a receipt. */}
        {(settled || overdueDays > 0) && (
          <p
            className={cn(
              "mb-4 self-start border-2 px-2 py-1 font-mono text-sm font-bold uppercase tracking-wider",
              view.status === "paid"
                ? "border-current"
                : "border-crimson-600 text-crimson-600 dark:border-crimson-400 dark:text-crimson-400",
            )}
          >
            {view.status === "paid"
              ? t("statusPaid")
              : view.status === "void"
                ? t("statusVoid")
                : t("statusOverdue", { days: overdueDays })}
          </p>
        )}
        {view.description && (
          <p className="mb-4 whitespace-pre-line text-muted-foreground">
            {view.description}
          </p>
        )}
        <div className="mb-6 h-px bg-foreground/20" />

        <section className="mb-8 grid grid-cols-2 gap-6 text-sm">
          <div className="flex flex-col gap-1">
            <span className={LABEL}>{t("from")}</span>
            {brand?.logoUrl && (
              // biome-ignore lint/performance/noImgElement: arbitrary upload host; next/image adds nothing in print
              <img
                src={brand.logoUrl}
                alt=""
                className="mb-1 h-8 w-auto max-w-28 object-contain object-left"
              />
            )}
            <strong>{brand?.businessName || t("yourBrand")}</strong>
            {brand?.taxId && (
              <span className="font-mono text-xs">{brand.taxId}</span>
            )}
            {brand?.email && (
              <span className="wrap-anywhere">{brand.email}</span>
            )}
            {brand?.phone && <span>{brand.phone}</span>}
            {brand?.address && (
              <span className="whitespace-pre-line">{brand.address}</span>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <span className={LABEL}>{t("billTo")}</span>
            {client ? (
              <>
                <strong>{client.name}</strong>
                {client.taxId && (
                  <span className="font-mono text-xs">{client.taxId}</span>
                )}
                {client.email && (
                  <span className="wrap-anywhere">{client.email}</span>
                )}
                {client.address && (
                  <span className="whitespace-pre-line">{client.address}</span>
                )}
              </>
            ) : (
              <span className="text-muted-foreground">{t("noClient")}</span>
            )}
          </div>
        </section>

        <dl className="mb-8 grid grid-cols-2 border-y border-foreground/20 sm:grid-cols-4">
          {meta.map(([k, v]) => (
            <div key={k} className="py-2 pr-2">
              <dt className={LABEL}>{k}</dt>
              <dd className="font-mono text-sm">{v}</dd>
            </div>
          ))}
        </dl>

        {/* Container query: in a narrow box (phone, sheet) qty and unit price fold under the item. */}
        <div className="@container">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-foreground text-left">
                <th className={`${LABEL} py-2 font-normal`}>{t("item")}</th>
                <th
                  className={`${LABEL} hidden whitespace-nowrap py-2 pl-2 text-right font-normal @md:table-cell`}
                >
                  {t("qty")}
                </th>
                <th
                  className={`${LABEL} hidden whitespace-nowrap py-2 pl-2 text-right font-normal @md:table-cell`}
                >
                  {t("unitPrice")}
                </th>
                <th
                  className={`${LABEL} whitespace-nowrap py-2 pl-2 text-right font-normal`}
                >
                  {t("amount")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/15">
              {view.items.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-3 text-muted-foreground">
                    {t("noItems")}
                  </td>
                </tr>
              )}
              {shown.lines.map(({ item, unitCents, amountCents }) => (
                <tr key={item.id} className="align-top">
                  <td className="py-2.5 pr-3">
                    {item.name}
                    <span className="block font-mono text-xs text-muted-foreground @md:hidden">
                      {qtyOf(item)} × {money(unitCents)}
                    </span>
                    {item.type === "hourly" &&
                      item.complexity !== "low" &&
                      brand?.showComplexity && (
                        <span className="block text-xs text-muted-foreground">
                          {t("adjusted", {
                            hours: formatHours(item.hours, locale),
                            factor: new Intl.NumberFormat(locale).format(
                              COMPLEXITY_MULTIPLIER[item.complexity],
                            ),
                          })}
                        </span>
                      )}
                  </td>
                  <td className="hidden py-2.5 text-right font-mono @md:table-cell">
                    {qtyOf(item)}
                  </td>
                  <td className="hidden py-2.5 pl-2 text-right font-mono @md:table-cell">
                    {money(unitCents)}
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 text-right font-mono">
                    {money(amountCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 ml-auto flex w-full max-w-72 flex-col gap-1 border-t-2 border-foreground pt-3 text-sm">
          <Line label={t("subtotal")} value={money(shown.subtotalCents)} />
          {shown.discountCents > 0 && (
            <Line
              label={
                view.discountType === "percent"
                  ? t("discountPct", { pct: view.discountValue })
                  : t("discount")
              }
              value={`− ${money(shown.discountCents)}`}
            />
          )}
          {shown.contingencyCents > 0 && (
            <Line
              label={t("contingency", { pct: view.contingencyPct })}
              value={money(shown.contingencyCents)}
            />
          )}
          {totals.taxCents > 0 && (
            <Line
              label={`${view.taxLabel || t("tax")} (${view.taxPct}%)${view.taxMode === "withhold" ? ` · ${t("withheld")}` : ""}`}
              value={`${view.taxMode === "withhold" ? "−" : "+"} ${money(totals.taxCents)}`}
            />
          )}
          <div className="mt-2 flex items-baseline justify-between gap-4 bg-foreground px-2 py-1.5 text-background">
            <dt className="font-mono text-xs uppercase tracking-wider">
              {t("total")}
            </dt>
            <dd className="font-sans text-xl font-bold tracking-tight">
              {money(totals.totalCents)}
            </dd>
          </div>
          {view.paidCents > 0 && (
            <>
              <Line label={t("paid")} value={money(view.paidCents)} />
              <Line label={t("open")} value={money(openAmount)} strong />
            </>
          )}
        </dl>

        {totals.totalHours > 0 && (
          <p className="mt-4 text-xs text-muted-foreground">
            {t("effort", {
              hours: formatHours(totals.totalHours, locale),
              days: totals.workDays,
            })}
          </p>
        )}

        {brand?.paymentInstructions && (
          <section className="mt-8 flex flex-col gap-1 text-sm">
            <span className={LABEL}>{t("payment")}</span>
            <p className="whitespace-pre-line">{brand.paymentInstructions}</p>
          </section>
        )}

        {view.terms && (
          <section className="mt-8 flex flex-col gap-1 text-sm">
            <span className={LABEL}>{t("terms")}</span>
            <p className="whitespace-pre-line">{view.terms}</p>
          </section>
        )}

        {view.contract && (
          <section className="mt-6 flex flex-col gap-1 text-sm">
            <span className={LABEL}>{t("contract")}</span>
            <p>{view.contract.title}</p>
          </section>
        )}

        {view.kind === "invoice" &&
          !settled &&
          brand?.pixKey &&
          openAmount > 0 && (
            <section className="mt-8 break-inside-avoid">
              <PixBlock
                pixKey={brand.pixKey}
                name={brand.businessName || t("yourBrand")}
                city={brand.pixCity}
                amountCents={openAmount}
                txid={code}
                label={t("pixTitle", { amount: money(openAmount) })}
              />
            </section>
          )}

        {view.approval && (
          <p className="mt-8 border-l-2 border-foreground pl-3 text-xs">
            {t("approvedBy", {
              name: view.approval.name,
              date: formatDate(view.approval.at.slice(0, 10), locale),
            })}
            {view.approval.contractTitle &&
              ` · ${t("acceptedContract", { title: view.approval.contractTitle })}`}
          </p>
        )}

        {/* mt-auto pins the footer to the bottom of the A4 sheet, like an article's. */}
        <div className="mt-auto pt-8">
          <DocumentFooterRenderer
            footer={{
              ...defaultDesignDocumentFooter,
              lines: brand?.footerNote
                ? [brand.businessName || t("yourBrand"), brand.footerNote]
                : [brand?.businessName || t("yourBrand")],
            }}
          />
        </div>
      </PaperSurface>
    </>
  );
}

function Line({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""}`}
    >
      <dt className={strong ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
