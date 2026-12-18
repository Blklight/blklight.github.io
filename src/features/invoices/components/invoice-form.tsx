"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Controller,
  type UseFormReturn,
  useFieldArray,
  useWatch,
} from "react-hook-form";
import { EYEBROW } from "@/components/page-actions";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatCurrency, formatHours } from "../format";
import { totalsOf } from "../rules";
import type { InvoiceDraftValues } from "../schema";
import type { Client, InvoiceKind, ItemType } from "../types";
import { AgreementPanel } from "./agreement-panel";
import { CurrencySelect } from "./currency-select";
import { Err, ItemRow, liveTotalsInput, ROW } from "./invoice-items";
import { InfoHint, Panel } from "./ui";

export { finite, liveTotalsInput, sanitizeItems } from "./invoice-items";

export function InvoiceForm({
  form,
  kind,
  clients,
  defaultRateCents,
  contracts,
  onGenerateContract,
  generatingContract = false,
  contractsApp = true,
}: {
  form: UseFormReturn<InvoiceDraftValues>;
  kind: InvoiceKind;
  clients: Client[];
  defaultRateCents: number;
  /** Contract-type documents of the same owner, to link. */
  contracts: { id: string; title: string }[];
  /** Creates a contract draft from this document, links it and opens the editor. */
  onGenerateContract?: () => void;
  generatingContract?: boolean;
  /** Writing and generating contracts belong to the contracts app; linking one stays here. */
  contractsApp?: boolean;
}) {
  const t = useTranslations("invoices.form");
  const locale = useLocale();
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });
  const values = useWatch({ control: form.control });
  const currency = values.currency ?? "BRL";
  const totals = totalsOf(liveTotalsInput(values as InvoiceDraftValues));
  const errors = form.formState.errors;

  const addItem = (type: ItemType) =>
    append({
      id: crypto.randomUUID(),
      type,
      name: "",
      hours: type === "hourly" ? 1 : 0,
      complexity: "medium",
      quantity: type === "fixed" ? 1 : 0,
      unitPriceCents: defaultRateCents,
    });

  return (
    // A disabled fieldset disables every control inside: sent documents are read-only.
    <div className="flex min-w-0 flex-col gap-6">
      <Panel index="01" title={t("clientSection")}>
        <FieldGroup className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="clientId">{t("client")}</FieldLabel>
            <Controller
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <Select
                  items={Object.fromEntries(clients.map((c) => [c.id, c.name]))}
                  value={field.value}
                  onValueChange={(v) => field.onChange(v ?? null)}
                >
                  <SelectTrigger id="clientId" className="w-full">
                    <SelectValue placeholder={t("pickClient")} />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldDescription>
              <Link
                href="/invoices/clients"
                className="underline underline-offset-4"
              >
                {clients.length === 0
                  ? t("addFirstClient")
                  : t("manageClients")}
              </Link>
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="projectName">{t("projectName")}</FieldLabel>
            <Input id="projectName" {...form.register("projectName")} />
            <Err error={errors.projectName} />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="description">{t("description")}</FieldLabel>
            <Textarea
              id="description"
              rows={2}
              {...form.register("description")}
            />
            <Err error={errors.description} />
          </Field>
        </FieldGroup>
      </Panel>

      <Panel index="02" title={t("itemsSection")} hint={t("complexityHelp")}>
        <div
          className={cn(
            ROW,
            "hidden border-b border-foreground/20 pb-2 sm:grid",
          )}
          aria-hidden
        >
          <span className={cn(EYEBROW, "col-span-full")}>{t("itemName")}</span>
          <span className={cn(EYEBROW, "text-right")}>{t("hoursOrQty")}</span>
          <span className={EYEBROW}>{t("complexity")}</span>
          <span className={cn(EYEBROW, "text-right")}>{t("price")}</span>
          <span className={cn(EYEBROW, "text-right")}>{t("lineTotal")}</span>
          <span />
        </div>
        {fields.length === 0 && (
          <p className="py-6 text-sm text-muted-foreground">{t("noItems")}</p>
        )}
        <ul className="divide-y divide-foreground/10">
          {fields.map((f, index) => (
            <ItemRow
              key={f.id}
              form={form}
              index={index}
              currency={currency}
              onRemove={() => remove(index)}
            />
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => addItem("hourly")}
          >
            <Plus />
            {t("addHourly")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => addItem("fixed")}
          >
            <Plus />
            {t("addFixed")}
          </Button>
        </div>
      </Panel>

      {/* Same strip as the dashboard numbers: the total leads, inverted; the parts below. */}
      <dl
        aria-label={t("summarySection")}
        className="mr-2 grid grid-cols-2 gap-px border border-foreground bg-foreground shadow-pop-bl-static [--shadow-pop-color:var(--foreground)] sm:grid-cols-4"
      >
        <div className="letterhead-grain-noise letterhead-grain-overlay relative col-span-2 overflow-hidden bg-foreground p-4 text-background sm:col-span-4 sm:p-5">
          <dt className="font-mono text-xs uppercase tracking-wider text-background/70">
            {t("summarySection")}
          </dt>
          <dd className="mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums md:text-4xl">
            {formatCurrency(totals.totalCents, currency, locale)}
          </dd>
        </div>
        {[
          {
            label: t("totalHours"),
            help: t("totalHoursHelp"),
            value: formatHours(totals.totalHours, locale),
          },
          {
            label: t("workDays"),
            help: t("workDaysHelp"),
            value: String(totals.workDays),
          },
          {
            label: t("subtotal"),
            value: formatCurrency(totals.baseCents, currency, locale),
          },
          {
            label: t("contingencyShort"),
            value: formatCurrency(totals.contingencyCents, currency, locale),
          },
        ].map((cell) => (
          <div
            key={cell.label}
            className="background-texture texture-item min-w-0 bg-light p-4 dark:bg-dark book:bg-sepia sm:p-5"
          >
            <dt className="flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {cell.label}
              {cell.help && <InfoHint label={cell.label}>{cell.help}</InfoHint>}
            </dt>
            <dd className="mt-2 font-mono text-xl font-bold tracking-tight tabular-nums">
              {cell.value}
            </dd>
          </div>
        ))}
      </dl>

      <Panel index="03" title={t("termsSection")}>
        {/* Six columns, every row filled: dates by 3; quote: contingency + discount, then tax alone; invoice: discount + tax. */}
        <FieldGroup className="grid gap-3 sm:grid-cols-6">
          <Field className="min-w-0 sm:col-span-2">
            <FieldLabel htmlFor="currency">{t("currency")}</FieldLabel>
            <Controller
              control={form.control}
              name="currency"
              render={({ field, fieldState }) => (
                <>
                  <CurrencySelect
                    id="currency"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!fieldState.error}
                  />
                  <Err error={fieldState.error} />
                </>
              )}
            />
          </Field>
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="issueDate">{t("issueDate")}</FieldLabel>
            <Input id="issueDate" type="date" {...form.register("issueDate")} />
            <Err error={errors.issueDate} />
          </Field>
          {kind === "quote" ? (
            <Field className="sm:col-span-2">
              <div className="flex items-center gap-1">
                <FieldLabel htmlFor="validUntil">{t("validUntil")}</FieldLabel>
                <InfoHint label={t("validUntil")}>
                  {t("validUntilHelp")}
                </InfoHint>
              </div>
              <Input
                id="validUntil"
                type="date"
                {...form.register("validUntil", {
                  setValueAs: (v) => v || null,
                })}
              />
            </Field>
          ) : (
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="dueDate">{t("dueDate")}</FieldLabel>
              <Input
                id="dueDate"
                type="date"
                {...form.register("dueDate", { setValueAs: (v) => v || null })}
              />
            </Field>
          )}
          {kind === "quote" && (
            <Field className="sm:col-span-2">
              <div className="flex items-center gap-1">
                <FieldLabel htmlFor="contingencyPct">
                  {t("contingency")}
                </FieldLabel>
                <InfoHint label={t("contingency")}>
                  {t("contingencyHelp")}
                </InfoHint>
              </div>
              <Input
                id="contingencyPct"
                type="number"
                min={0}
                max={100}
                step="1"
                className="font-mono"
                {...form.register("contingencyPct", { valueAsNumber: true })}
              />
              <Err error={errors.contingencyPct} />
            </Field>
          )}
          <Field
            className={kind === "quote" ? "sm:col-span-4" : "sm:col-span-2"}
          >
            <div className="flex items-center gap-1">
              <FieldLabel htmlFor="discountValue">{t("discount")}</FieldLabel>
              <InfoHint label={t("discount")}>{t("discountHelp")}</InfoHint>
            </div>
            <div className="flex gap-2">
              <Controller
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <Select
                    items={{ percent: "%", fixed: currency }}
                    value={field.value}
                    onValueChange={(v) => {
                      field.onChange(v);
                      form.setValue("discountValue", 0, {
                        shouldValidate: true,
                      });
                    }}
                  >
                    <SelectTrigger
                      aria-label={t("discountType")}
                      className="w-20 shrink-0"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectItem value="percent">%</SelectItem>
                      <SelectItem value="fixed">{currency}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <Controller
                control={form.control}
                name="discountValue"
                render={({ field, fieldState }) => (
                  // Remounted on type change: percent is shown as is, fixed as money (cents ÷ 100).
                  <Input
                    key={values.discountType}
                    id="discountValue"
                    type="number"
                    min={0}
                    step={values.discountType === "percent" ? "1" : "0.01"}
                    className="font-mono"
                    aria-invalid={!!fieldState.error}
                    defaultValue={
                      values.discountType === "percent"
                        ? field.value
                        : field.value / 100
                    }
                    onChange={(e) => {
                      const v = e.target.valueAsNumber;
                      field.onChange(
                        values.discountType === "percent"
                          ? v
                          : Math.round(v * 100),
                      );
                    }}
                  />
                )}
              />
            </div>
            <Err error={errors.discountValue} />
          </Field>
          <Field
            className={kind === "quote" ? "sm:col-span-6" : "sm:col-span-4"}
          >
            <div className="flex items-center gap-1">
              <FieldLabel htmlFor="taxPct">{t("tax")}</FieldLabel>
              <InfoHint label={t("tax")}>{t("taxHelp")}</InfoHint>
            </div>
            <div className="flex flex-wrap gap-2">
              <Input
                id="taxPct"
                type="number"
                min={0}
                max={100}
                step="0.01"
                className="w-20 shrink-0 font-mono"
                aria-label={t("taxPct")}
                {...form.register("taxPct", { valueAsNumber: true })}
              />
              <Input
                aria-label={t("taxLabel")}
                placeholder={t("taxLabelPlaceholder")}
                className="min-w-32 flex-1"
                {...form.register("taxLabel")}
              />
              <Controller
                control={form.control}
                name="taxMode"
                render={({ field }) => (
                  <Select
                    items={{ add: t("taxAdd"), withhold: t("taxWithhold") }}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      aria-label={t("taxMode")}
                      className="w-68 shrink-0"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      <SelectItem value="add">{t("taxAdd")}</SelectItem>
                      <SelectItem value="withhold">
                        {t("taxWithhold")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <Err error={errors.taxPct} />
          </Field>
        </FieldGroup>
      </Panel>

      <AgreementPanel
        form={form}
        contracts={contracts}
        onGenerateContract={onGenerateContract}
        generatingContract={generatingContract}
        contractsApp={contractsApp}
      />
    </div>
  );
}
