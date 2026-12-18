"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import {
  Controller,
  type FieldError as RhfFieldError,
  useForm,
  useWatch,
} from "react-hook-form";
import {
  ActionStatus,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import * as api from "@/features/invoices/api";
import { CurrencySelect } from "@/features/invoices/components/currency-select";
import { InvoiceDocument } from "@/features/invoices/components/invoice-document";
import {
  InfoHint,
  InvoicesShell,
  PageHeader,
  Panel,
} from "@/features/invoices/components/ui";
import { useCanManage, useInvoiceOwnerStore } from "@/features/invoices/owner";
import { useBrand, useInvoiceMutation } from "@/features/invoices/queries";
import { today } from "@/features/invoices/rules";
import { brandSchema } from "@/features/invoices/schema";
import {
  type BrandProfile,
  type OwnerKey,
  PAPER_TEXTURES,
  type PublicInvoice,
} from "@/features/invoices/types";
import {
  IMAGE_ACCEPT,
  uploadWithToast,
  useUploadToast,
} from "@/features/uploads/api";
import { useValidationMessage } from "@/i18n/use-validation-message";

export default function BrandPage() {
  return (
    <InvoicesShell>
      <BrandLoader />
    </InvoicesShell>
  );
}

function BrandLoader() {
  const t = useTranslations("invoices.brand");
  const owner = useInvoiceOwnerStore((s) => s.owner);
  const brand = useBrand(owner);
  if (!brand.data)
    return <div className="px-4 py-10 md:px-8">{t("loading")}</div>;
  return <BrandForm key={owner} owner={owner} brand={brand.data} />;
}

const sampleView = (
  brand: BrandProfile,
  sample: string,
  itemName: string,
): PublicInvoice => ({
  kind: "invoice",
  status: "draft",
  number: 1,
  projectName: sample,
  description: "",
  contingencyPct: 0,
  discountType: "percent",
  discountValue: 0,
  taxLabel: "",
  taxPct: 0,
  taxMode: "add",
  hoursPerDay: 8,
  currency: brand.currency,
  issueDate: today(),
  dueDate: null,
  validUntil: null,
  terms: brand.defaultTerms,
  items: [
    {
      id: "sample",
      type: "hourly",
      name: itemName,
      hours: 10,
      complexity: "medium",
      quantity: 0,
      unitPriceCents: Number.isFinite(brand.defaultHourlyRateCents)
        ? brand.defaultHourlyRateCents
        : 0,
    },
  ],
  client: null,
  brand,
  contract: null,
  paidCents: 0,
  approval: null,
});

function BrandForm({ owner, brand }: { owner: OwnerKey; brand: BrandProfile }) {
  const canManage = useCanManage(owner);
  const t = useTranslations("invoices.brand");
  const message = useValidationMessage();
  const form = useForm<BrandProfile>({
    resolver: zodResolver(brandSchema),
    defaultValues: brand,
  });
  const values = useWatch({ control: form.control }) as BrandProfile;
  const save = useInvoiceMutation((b: BrandProfile) => api.saveBrand(owner, b));
  const [status, announce] = useActionStatus();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const uploadToast = useUploadToast("image");
  const { errors, isDirty } = form.formState;

  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
  const err = (e?: RhfFieldError) =>
    e && <FieldError>{message(e.message)}</FieldError>;

  const text = (name: keyof BrandProfile, label: string, multiline = false) => (
    <Field>
      <FieldLabel htmlFor={`b-${name}`}>{label}</FieldLabel>
      {multiline ? (
        <Textarea id={`b-${name}`} rows={2} {...form.register(name)} />
      ) : (
        <Input id={`b-${name}`} {...form.register(name)} />
      )}
      {err(errors[name])}
    </Field>
  );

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
            type="submit"
            form="brand-form"
            data-primary
            className={PRIMARY}
            disabled={!canManage || save.isPending || uploading}
          >
            {t("save")}
            <PrimaryArrow />
          </button>
        }
      />
      {/* Same split as the document editor: form | sticky preview. */}
      <div className="-mt-6 mb-8 flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{t("help")}</p>
        {!canManage && <p className="text-sm">{t("onlyManagers")}</p>}
        {isDirty && (
          <p className="text-sm font-medium" aria-live="polite">
            {t("unsaved")}
          </p>
        )}
        <ActionStatus status={status} />
      </div>
      <div className="grid gap-8 xl:grid-cols-2">
        <form
          id="brand-form"
          className="flex min-w-0 flex-col gap-6"
          onSubmit={form.handleSubmit((b) =>
            save.mutate(b, {
              onSuccess: () => {
                form.reset(b);
                announce(t("saved"));
              },
              onError: () => announce(t("saveError"), "error"),
            }),
          )}
        >
          {/* Members see the brand; owners and admins edit it (FATURAS.md). */}
          <fieldset
            disabled={!canManage}
            className="flex min-w-0 flex-col gap-6"
          >
            <Panel index="01" title={t("logo")}>
              <Controller
                control={form.control}
                name="logoUrl"
                render={({ field }) => (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInput}
                      type="file"
                      accept={IMAGE_ACCEPT}
                      hidden
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        setUploading(true);
                        const uploaded = await uploadWithToast(
                          file,
                          "logo",
                          uploadToast,
                        );
                        setUploading(false);
                        if (uploaded) field.onChange(uploaded.url);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={uploading}
                      onClick={() => fileInput.current?.click()}
                    >
                      {t("uploadLogo")}
                    </Button>
                    {field.value && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => field.onChange(null)}
                      >
                        {t("removeLogo")}
                      </Button>
                    )}
                  </div>
                )}
              />
            </Panel>

            <Panel index="02" title={t("identity")}>
              <FieldGroup className="grid gap-3 sm:grid-cols-2">
                {text("businessName", t("businessName"))}
                {text("taxId", t("taxId"))}
                {text("email", t("email"))}
                {text("phone", t("phone"))}
              </FieldGroup>
              {text("address", t("address"), true)}
            </Panel>

            <Panel index="03" title={t("billing")}>
              {text("paymentInstructions", t("paymentInstructions"), true)}
              <FieldGroup className="grid grid-cols-[minmax(0,1fr)_10rem] gap-3">
                <Field>
                  <div className="flex items-center gap-1">
                    <FieldLabel htmlFor="b-pixKey">{t("pixKey")}</FieldLabel>
                    <InfoHint label={t("pixKey")}>{t("pixKeyHelp")}</InfoHint>
                  </div>
                  <Input id="b-pixKey" {...form.register("pixKey")} />
                  {err(errors.pixKey)}
                </Field>
                <Field>
                  <FieldLabel htmlFor="b-pixCity">{t("pixCity")}</FieldLabel>
                  <Input
                    id="b-pixCity"
                    maxLength={15}
                    {...form.register("pixCity")}
                  />
                  {err(errors.pixCity)}
                </Field>
              </FieldGroup>
              {text("defaultTerms", t("defaultTerms"), true)}
              {text("footerNote", t("footerNote"), true)}
              <Field>
                <div className="flex items-center gap-1">
                  <FieldLabel htmlFor="b-texture">
                    {t("paperTexture")}
                  </FieldLabel>
                  <InfoHint label={t("paperTexture")}>
                    {t("paperTextureHelp")}
                  </InfoHint>
                </div>
                <Controller
                  control={form.control}
                  name="paperTexture"
                  render={({ field }) => (
                    <Select
                      items={Object.fromEntries(
                        PAPER_TEXTURES.map((p) => [p, t(`texture.${p}`)]),
                      )}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="b-texture" className="w-full sm:w-64">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {PAPER_TEXTURES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {t(`texture.${p}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <FieldGroup className="flex-row flex-wrap gap-3">
                <Controller
                  control={form.control}
                  name="defaultHourlyRateCents"
                  render={({ field, fieldState }) => (
                    <Field className="w-44">
                      <div className="flex items-center gap-1">
                        <FieldLabel htmlFor="b-rate">
                          {t("defaultRate")}
                        </FieldLabel>
                        <InfoHint label={t("defaultRate")}>
                          {t("defaultRateHelp")}
                        </InfoHint>
                      </div>
                      <Input
                        id="b-rate"
                        type="number"
                        min={0}
                        step="0.01"
                        defaultValue={field.value / 100}
                        onChange={(e) =>
                          field.onChange(
                            Math.round(e.target.valueAsNumber * 100),
                          )
                        }
                      />
                      {err(fieldState.error)}
                    </Field>
                  )}
                />
                <Field className="w-full sm:w-60">
                  <div className="flex items-center gap-1">
                    <FieldLabel htmlFor="b-currency">
                      {t("currency")}
                    </FieldLabel>
                    <InfoHint label={t("currency")}>
                      {t("currencyHelp")}
                    </InfoHint>
                  </div>
                  <Controller
                    control={form.control}
                    name="currency"
                    render={({ field, fieldState }) => (
                      <CurrencySelect
                        id="b-currency"
                        value={field.value}
                        onChange={field.onChange}
                        invalid={!!fieldState.error}
                      />
                    )}
                  />
                  {err(errors.currency)}
                </Field>
              </FieldGroup>
              <Controller
                control={form.control}
                name="showComplexity"
                render={({ field }) => (
                  <Field
                    orientation="horizontal"
                    className="items-center gap-3"
                  >
                    <Switch
                      id="b-showComplexity"
                      // Base UI's Switch ignores the disabled fieldset around it.
                      disabled={!canManage}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <div className="flex items-center gap-1">
                      <FieldLabel htmlFor="b-showComplexity">
                        {t("showComplexity")}
                      </FieldLabel>
                      <InfoHint label={t("showComplexity")}>
                        {t("showComplexityHelp")}
                      </InfoHint>
                    </div>
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="showContingency"
                render={({ field }) => (
                  <Field
                    orientation="horizontal"
                    className="items-center gap-3"
                  >
                    <Switch
                      id="b-showContingency"
                      // Base UI's Switch ignores the disabled fieldset around it.
                      disabled={!canManage}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <div className="flex items-center gap-1">
                      <FieldLabel htmlFor="b-showContingency">
                        {t("showContingency")}
                      </FieldLabel>
                      <InfoHint label={t("showContingency")}>
                        {t("showContingencyHelp")}
                      </InfoHint>
                    </div>
                  </Field>
                )}
              />
            </Panel>
          </fieldset>
        </form>

        <aside aria-label={t("preview")} className="min-w-0">
          <div className="mx-auto max-w-[42rem] xl:sticky xl:top-4">
            <InvoiceDocument
              view={sampleView(values, t("sampleProject"), t("sampleItem"))}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
