"use client";

import { Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  type Control,
  Controller,
  type FieldError as RhfFieldError,
  type UseFormReturn,
  useWatch,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { COMPLEXITY, COMPLEXITY_MULTIPLIER, itemTotals } from "../calc";
import { formatCurrency, formatHours } from "../format";
import { toCalcItem } from "../rules";
import type { InvoiceDraftValues } from "../schema";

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

export function Err({ error }: { error?: RhfFieldError }) {
  const message = useValidationMessage();
  return error ? <FieldError>{message(error.message)}</FieldError> : null;
}

/** Input in currency units, value in cents. Uncontrolled display so typing "50," is not reformatted. */
export function MoneyInput({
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
export const ROW =
  "grid grid-cols-2 gap-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_7.5rem_minmax(0,7.5rem)_2.25rem] sm:items-start";
export const CELL_LABEL =
  "sm:hidden font-mono text-xs uppercase tracking-wider text-muted-foreground";

export function ItemRow({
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
