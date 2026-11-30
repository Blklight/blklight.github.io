"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  type Control,
  Controller,
  type FieldError as RhfFieldError,
  type UseFormReturn,
  useFieldArray,
  useWatch,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { FilletCard } from "@/components/ui/fillet-card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { cn } from "@/lib/utils";
import { COMPLEXITY, COMPLEXITY_MULTIPLIER, itemTotals } from "../calc";
import { formatCurrency, formatHours } from "../format";
import { toCalcItem, totalsOf } from "../rules";
import type { InvoiceDraftValues } from "../schema";
import type { Client, InvoiceKind, ItemType } from "../types";
import { CurrencySelect } from "./currency-select";
import { EYEBROW, InfoHint, Panel } from "./ui";

/** NaN (empty number input) counts as 0 so the live totals never show "NaN". */
export const finite = (n: number) => (Number.isFinite(n) ? n : 0);

/** Form values made safe for the live totals (empty number inputs count as 0). */
export const liveTotalsInput = (v: InvoiceDraftValues) => ({
  items: sanitizeItems(v.items ?? []),
  contingencyPct: finite(v.contingencyPct ?? 0),
  discountType: v.discountType,
  discountValue: finite(v.discountValue ?? 0),
  taxPct: finite(v.taxPct ?? 0),
  taxMode: v.taxMode,
  hoursPerDay: finite(v.hoursPerDay ?? 8) || 8,
});

export const sanitizeItems = (items: InvoiceDraftValues["items"]) =>
  items.map((it) => ({
    ...it,
    hours: finite(it.hours),
    quantity: finite(it.quantity),
    unitPriceCents: finite(it.unitPriceCents),
  }));

function Err({ error }: { error?: RhfFieldError }) {
  const message = useValidationMessage();
  return error ? <FieldError>{message(error.message)}</FieldError> : null;
}

/** Input in currency units, value in cents. Uncontrolled display so typing "50," is not reformatted. */
function MoneyInput({
  control,
  name,
  label,
}: {
  control: Control<InvoiceDraftValues>;
  name: `items.${number}.unitPriceCents`;
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          aria-label={label}
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          className="text-right font-mono"
          defaultValue={Number.isFinite(field.value) ? field.value / 100 : ""}
          onChange={(e) =>
            field.onChange(Math.round(e.target.valueAsNumber * 100))
          }
          onBlur={field.onBlur}
          aria-invalid={!!fieldState.error}
        />
      )}
    />
  );
}

// Desktop: one grid row per item. Mobile: the same cells wrap into two columns.
const ROW =
  "grid grid-cols-2 gap-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_7.5rem_minmax(0,7.5rem)_2.25rem] sm:items-start";
const CELL_LABEL =
  "sm:hidden font-mono text-[11px] uppercase tracking-wider text-muted-foreground";

function ItemRow({
  form,
  index,
  currency,
  onRemove,
}: {
  form: UseFormReturn<InvoiceDraftValues>;
  index: number;
  currency: string;
  onRemove: () => void;
}) {
  const t = useTranslations("invoices.form");
  const tc = useTranslations("invoices.complexity");
  const message = useValidationMessage();
  const locale = useLocale();
  const item = useWatch({ control: form.control, name: `items.${index}` });
  const errors = form.formState.errors.items?.[index];
  const [clean] = sanitizeItems([item]);
  const { adjustedHours, costCents } = itemTotals(toCalcItem(clean));
  const money = (c: number) => formatCurrency(c, currency, locale);
  const hourly = item.type === "hourly";
  const firstError =
    errors?.name ?? errors?.hours ?? errors?.quantity ?? errors?.unitPriceCents;

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className={ROW}>
        <div className="col-span-full flex flex-col gap-1">
          <span aria-hidden className={CELL_LABEL}>
            {t("itemName")}
          </span>
          <Input
            aria-label={t("itemName")}
            placeholder={t(hourly ? "hourlyPlaceholder" : "fixedPlaceholder")}
            aria-invalid={!!errors?.name}
            {...form.register(`items.${index}.name`)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span aria-hidden className={CELL_LABEL}>
            {t(hourly ? "hours" : "quantity")}
          </span>
          {hourly ? (
            <Input
              aria-label={t("hours")}
              type="number"
              min={0}
              step="0.5"
              className="text-right font-mono"
              aria-invalid={!!errors?.hours}
              {...form.register(`items.${index}.hours`, {
                valueAsNumber: true,
              })}
            />
          ) : (
            <Input
              aria-label={t("quantity")}
              type="number"
              min={0}
              step="1"
              className="text-right font-mono"
              aria-invalid={!!errors?.quantity}
              {...form.register(`items.${index}.quantity`, {
                valueAsNumber: true,
              })}
            />
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span aria-hidden className={CELL_LABEL}>
            {t("complexity")}
          </span>
          {hourly ? (
            <Controller
              control={form.control}
              name={`items.${index}.complexity`}
              render={({ field }) => (
                <Select
                  items={Object.fromEntries(COMPLEXITY.map((c) => [c, tc(c)]))}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    aria-label={t("complexity")}
                    className="w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {COMPLEXITY.map((c) => (
                      <SelectItem key={c} value={c}>
                        {tc(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          ) : (
            <span className="hidden h-9 items-center px-3 text-muted-foreground sm:flex">
              —
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <span aria-hidden className={CELL_LABEL}>
            {t(hourly ? "hourlyRate" : "unitPrice")}
          </span>
          <MoneyInput
            control={form.control}
            name={`items.${index}.unitPriceCents`}
            label={t(hourly ? "hourlyRate" : "unitPrice")}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span aria-hidden className={CELL_LABEL}>
            {t("lineTotal")}
          </span>
          <span className="flex h-9 items-center justify-end font-mono font-semibold">
            {money(costCents)}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label={t("removeItem")}
          className="col-span-2 justify-self-end sm:col-span-1"
        >
          <Trash2 />
        </Button>
      </div>
      {hourly && (
        // The formula stays visible: transparency for the client is the point of the tool.
        <p className="font-mono text-xs text-muted-foreground">
          {`${formatHours(clean.hours, locale)} × ${new Intl.NumberFormat(locale).format(COMPLEXITY_MULTIPLIER[clean.complexity])} = ${formatHours(adjustedHours, locale)} × ${money(clean.unitPriceCents)}`}
        </p>
      )}
      {firstError && (
        <p className="text-destructive text-xs">
          {message(firstError.message)}
        </p>
      )}
    </li>
  );
}

export function InvoiceForm({
  form,
  kind,
  clients,
  defaultRateCents,
  contracts,
}: {
  form: UseFormReturn<InvoiceDraftValues>;
  kind: InvoiceKind;
  clients: Client[];
  defaultRateCents: number;
  /** Contract-type documents of the same owner, to link. */
  contracts: { id: string; title: string }[];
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
            <FieldLabel>{t("client")}</FieldLabel>
            <Controller
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <Select
                  items={Object.fromEntries(clients.map((c) => [c.id, c.name]))}
                  value={field.value}
                  onValueChange={(v) => field.onChange(v ?? null)}
                >
                  <SelectTrigger className="w-full">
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
                href="/faturas/clientes"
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

      <Panel
        index="02"
        title={t("itemsSection")}
        hint={
          <InfoHint label={t("complexity")}>{t("complexityHelp")}</InfoHint>
        }
      >
        <div
          className={cn(
            ROW,
            "hidden border-b border-foreground/20 pb-2 sm:grid",
          )}
          aria-hidden
        >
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

      <FilletCard
        corners={["tr", "bl"]}
        size="lg"
        radius={6}
        rounded={2}
        bordered={false}
        className="bg-dark p-6 text-light md:p-8"
      >
        <p className="font-mono text-xs uppercase tracking-wider text-light/60">
          {t("summarySection")}
        </p>
        <p className="mt-2 font-mono text-4xl font-bold tracking-tight tabular-nums text-cyber-yellow-400 md:text-5xl">
          {formatCurrency(totals.totalCents, currency, locale)}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-light/15 pt-4 sm:grid-cols-4">
          <div>
            <dt className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-light/60">
              {t("totalHours")}
              <InfoHint label={t("totalHours")}>{t("totalHoursHelp")}</InfoHint>
            </dt>
            <dd className="mt-1 font-mono text-lg">
              {formatHours(totals.totalHours, locale)}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-light/60">
              {t("workDays")}
              <InfoHint label={t("workDays")}>{t("workDaysHelp")}</InfoHint>
            </dt>
            <dd className="mt-1 font-mono text-lg">{totals.workDays}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-light/60">
              {t("subtotal")}
            </dt>
            <dd className="mt-1 font-mono text-lg">
              {formatCurrency(totals.baseCents, currency, locale)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-light/60">
              {t("contingencyShort")}
            </dt>
            <dd className="mt-1 font-mono text-lg">
              {formatCurrency(totals.contingencyCents, currency, locale)}
            </dd>
          </div>
        </dl>
      </FilletCard>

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
                      className="w-auto shrink-0"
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

      <Panel index="04" title={t("agreementSection")}>
        <Field>
          <div className="flex items-center gap-1">
            <FieldLabel htmlFor="terms">{t("terms")}</FieldLabel>
            <InfoHint label={t("terms")}>{t("termsHelp")}</InfoHint>
          </div>
          <Textarea
            id="terms"
            rows={3}
            placeholder={t("termsPlaceholder")}
            {...form.register("terms")}
          />
          <Err error={errors.terms} />
        </Field>
        <Field className="max-w-[31rem]">
          <div className="flex items-center gap-1">
            <FieldLabel>{t("contract")}</FieldLabel>
            <InfoHint label={t("contract")}>{t("contractHelp")}</InfoHint>
          </div>
          <Controller
            control={form.control}
            name="contractDocumentId"
            render={({ field }) => (
              <Select
                items={{
                  none: t("noContract"),
                  ...Object.fromEntries(contracts.map((c) => [c.id, c.title])),
                }}
                value={field.value ?? "none"}
                onValueChange={(v) => {
                  const picked = contracts.find((c) => c.id === v);
                  field.onChange(picked ? picked.id : null);
                  form.setValue("contractTitle", picked ? picked.title : null);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="none">{t("noContract")}</SelectItem>
                  {contracts.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription>
            <Link
              href="/escrever/contrato"
              className="underline underline-offset-4"
            >
              {t("newContract")}
            </Link>
          </FieldDescription>
        </Field>
        <Field>
          <div className="flex items-center gap-1">
            <FieldLabel htmlFor="notes">{t("notes")}</FieldLabel>
            <InfoHint label={t("notes")}>{t("notesHelp")}</InfoHint>
          </div>
          <Textarea id="notes" rows={2} {...form.register("notes")} />
        </Field>
      </Panel>
    </div>
  );
}
