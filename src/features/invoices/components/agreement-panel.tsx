"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Controller, type UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { InvoiceDraftValues } from "../schema";
import { Err } from "./invoice-items";
import { InfoHint, Panel } from "./ui";

/** 04 · terms, the linked contract (or a new one) and notes. */
export function AgreementPanel({
  form,
  contracts,
  onGenerateContract,
  generatingContract,
  contractsApp,
}: {
  form: UseFormReturn<InvoiceDraftValues>;
  contracts: { id: string; title: string }[];
  onGenerateContract?: () => void;
  generatingContract: boolean;
  contractsApp: boolean;
}) {
  const t = useTranslations("invoices.form");
  const errors = form.formState.errors;
  return (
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
        {contractsApp ? (
          <FieldDescription className="flex flex-wrap gap-x-4 gap-y-1">
            <Link
              href="/contracts/new"
              className="underline underline-offset-4"
            >
              {t("newContract")}
            </Link>
            {onGenerateContract && (
              <button
                type="button"
                onClick={onGenerateContract}
                disabled={generatingContract}
                className="underline underline-offset-4 disabled:opacity-50"
              >
                {generatingContract
                  ? t("generatingContract")
                  : t("generateContract")}
              </button>
            )}
          </FieldDescription>
        ) : (
          <FieldDescription>
            {t.rich("contractsAppHint", {
              link: (chunks) => (
                <Link
                  href="/account/apps"
                  className="underline underline-offset-4"
                >
                  {chunks}
                </Link>
              ),
            })}
          </FieldDescription>
        )}
      </Field>
      <Field>
        <div className="flex items-center gap-1">
          <FieldLabel htmlFor="notes">{t("notes")}</FieldLabel>
          <InfoHint label={t("notes")}>{t("notesHelp")}</InfoHint>
        </div>
        <Textarea id="notes" rows={2} {...form.register("notes")} />
      </Field>
    </Panel>
  );
}
