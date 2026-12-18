"use client";

import { Copy, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import {
  ActionStatus,
  CTA,
  EYEBROW,
  useActionStatus,
} from "@/components/page-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  COMPLEXITY,
  type Complexity,
  invoiceTotals,
  itemTotals,
} from "@/features/invoices/calc";
import { PageHeader, Panel } from "@/features/invoices/components/ui";
import { formatCurrency, formatHours } from "@/features/invoices/format";
import { useInvoiceOwnerStore } from "@/features/invoices/owner";
import { useBrand } from "@/features/invoices/queries";
import { hourlyRateCents } from "@/features/invoices/rate";

interface Task {
  key: number;
  name: string;
  hours: string;
  complexity: Complexity;
}

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const cents = (v: string) => Math.round(num(v) * 100);

/** Local only: nothing is sent to the API, the page forgets everything on leave. */
export function Calculator() {
  const t = useTranslations("invoices.calculator");
  const tc = useTranslations("invoices.complexity");
  const locale = useLocale();
  const owner = useInvoiceOwnerStore((s) => s.owner);
  const brand = useBrand(owner).data;
  const currency = brand?.currency ?? "BRL";
  const money = (c: number) => formatCurrency(c, currency, locale);
  const [status, announce] = useActionStatus();

  const [income, setIncome] = useState("");
  const [costs, setCosts] = useState("");
  const [tax, setTax] = useState("");
  const [weekly, setWeekly] = useState("");
  const suggested = hourlyRateCents({
    incomeCents: cents(income),
    costsCents: cents(costs),
    taxPct: num(tax),
    billableHoursPerWeek: num(weekly),
  });

  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState<Task[]>([
    { key: 0, name: "", hours: "", complexity: "medium" },
  ]);
  const [rate, setRate] = useState<string | null>(null);
  const rateValue =
    rate ??
    (brand?.defaultHourlyRateCents
      ? String(brand.defaultHourlyRateCents / 100)
      : "");
  const [contingency, setContingency] = useState("");

  const rateCents = cents(rateValue);
  const items = tasks.map((task) => ({
    type: "hourly" as const,
    hours: num(task.hours),
    complexity: task.complexity,
    unitPriceCents: rateCents,
  }));
  const totals = invoiceTotals(items, { contingencyPct: num(contingency) });

  const setTask = (key: number, patch: Partial<Task>) =>
    setTasks((all) => all.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  const copy = () => {
    const lines = tasks.flatMap((task, i) => {
      const hours = itemTotals(items[i]).adjustedHours;
      if (!hours) return [];
      return `• ${task.name.trim() || `${t("task")} ${i + 1}`}: ${formatHours(hours, locale)}`;
    });
    const text = [
      title.trim() ? `${t("textTitle")} — ${title.trim()}` : t("textUntitled"),
      ...lines,
      t("textTotal", {
        hours: formatHours(totals.totalHours, locale),
        days: totals.workDays,
      }),
      t("textValue", { value: money(totals.totalCents) }),
    ].join("\n");
    navigator.clipboard.writeText(text).then(
      () => announce(t("copied")),
      () => announce(t("copyError"), "error"),
    );
  };

  return (
    <div className="px-4 py-10 md:px-8 animate-fade-in">
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} />
      <p className="-mt-6 mb-10 max-w-prose text-muted-foreground">
        {t("lead")}
      </p>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel title={t("rateSection")} hint={t("rateHint")}>
          <LabeledInput
            {...NUMBER}
            step="0.01"
            label={t("income")}
            value={income}
            onChange={setIncome}
          />
          <LabeledInput
            {...NUMBER}
            step="0.01"
            label={t("costs")}
            value={costs}
            onChange={setCosts}
          />
          <LabeledInput
            {...NUMBER}
            label={t("tax")}
            value={tax}
            onChange={setTax}
          />
          <LabeledInput
            {...NUMBER}
            label={t("billableHours")}
            help={t("billableHelp")}
            value={weekly}
            onChange={setWeekly}
          />
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-foreground/20 pt-4">
            <div>
              <p className={EYEBROW}>{t("suggested")}</p>
              <output className="font-mono text-2xl font-semibold">
                {suggested === null ? "—" : money(suggested)}
              </output>
              {suggested === null && (
                <p className="text-sm text-muted-foreground">
                  {t("noSuggestion")}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              className={CTA}
              disabled={suggested === null}
              onClick={() =>
                suggested !== null && setRate(String(suggested / 100))
              }
            >
              {t("useSuggested")}
            </Button>
          </div>
        </Panel>

        <Panel title={t("jobSection")} hint={t("jobHint")}>
          <LabeledInput
            label={t("jobTitle")}
            value={title}
            onChange={setTitle}
            placeholder={t("jobTitlePlaceholder")}
          />
          <ul className="flex flex-col gap-2">
            {tasks.map((task, i) => (
              <li
                key={task.key}
                className="grid grid-cols-[5rem_minmax(0,1fr)_2.25rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_5rem_9rem_2.25rem]"
              >
                <Input
                  aria-label={`${t("task")} ${i + 1}`}
                  placeholder={t("taskPlaceholder")}
                  className="col-span-3 sm:col-span-1"
                  value={task.name}
                  onChange={(e) => setTask(task.key, { name: e.target.value })}
                />
                <Input
                  aria-label={`${t("hours")} ${i + 1}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.5"
                  className="text-right font-mono"
                  value={task.hours}
                  onChange={(e) => setTask(task.key, { hours: e.target.value })}
                />
                <Select
                  items={Object.fromEntries(COMPLEXITY.map((c) => [c, tc(c)]))}
                  value={task.complexity}
                  onValueChange={(v) =>
                    setTask(task.key, { complexity: v as Complexity })
                  }
                >
                  <SelectTrigger
                    aria-label={`${t("complexity")} ${i + 1}`}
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
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`${t("removeTask")} ${i + 1}`}
                  disabled={tasks.length === 1}
                  onClick={() =>
                    setTasks((all) => all.filter((x) => x.key !== task.key))
                  }
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            className={`${CTA} w-fit`}
            onClick={() =>
              setTasks((all) => [
                ...all,
                {
                  key: Math.max(...all.map((x) => x.key)) + 1,
                  name: "",
                  hours: "",
                  complexity: "medium",
                },
              ])
            }
          >
            <Plus aria-hidden className="size-3.5" />
            {t("addTask")}
          </Button>
          <div className="grid gap-4 sm:grid-cols-2">
            <LabeledInput
              {...NUMBER}
              step="0.01"
              label={t("hourlyRate")}
              value={rateValue}
              onChange={setRate}
            />
            <LabeledInput
              {...NUMBER}
              label={t("contingency")}
              value={contingency}
              onChange={setContingency}
            />
          </div>
          <dl className="grid grid-cols-3 gap-4 border-t border-foreground/20 pt-4">
            <Stat
              label={t("totalHours")}
              value={formatHours(totals.totalHours, locale)}
            />
            <Stat label={t("workDays")} value={String(totals.workDays)} />
            <Stat label={t("total")} value={money(totals.totalCents)} />
          </dl>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className={CTA}
              disabled={totals.totalHours === 0}
              onClick={copy}
            >
              <Copy aria-hidden className="size-3.5" />
              {t("copy")}
            </Button>
            <ActionStatus status={status} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function LabeledInput({
  label,
  help,
  value,
  onChange,
  ...rest
}: {
  label: string;
  help?: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.ComponentProps<typeof Input>, "value" | "onChange">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-help` : undefined}
        {...rest}
      />
      {help && (
        <p id={`${id}-help`} className="text-sm text-muted-foreground">
          {help}
        </p>
      )}
    </div>
  );
}

const NUMBER = {
  type: "number",
  inputMode: "decimal",
  min: 0,
  className: "font-mono",
} as const;

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className={EYEBROW}>{label}</dt>
      <dd className="truncate font-mono text-lg font-semibold">{value}</dd>
    </div>
  );
}
